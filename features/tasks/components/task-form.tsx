"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormField, fieldA11y } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { easeOut } from "@/lib/motion";
import type { Member, Room } from "@/features/workspace/types";

import { createTaskAction, deleteTaskAction, updateTaskAction } from "../actions";
import { STATUS_LABEL, STATUS_ORDER } from "../constants";
import { taskFormSchema, type TaskFormValues } from "../schemas";
import { useTasksStore } from "../store";
import type { TaskItem, TaskStatus } from "../types";

type TaskFormProps =
  | {
      mode: "create";
      initialStatus: TaskStatus;
      workspaceId: string;
      members: Member[];
      rooms: Room[];
    }
  | {
      mode: "edit";
      task: TaskItem;
      workspaceId: string;
      members: Member[];
      rooms: Room[];
    };

function toDefaults(props: TaskFormProps): TaskFormValues {
  if (props.mode === "edit") {
    const { task } = props;
    return {
      title: task.title,
      description: task.description,
      status: task.status,
      assigneeId: task.assigneeId ?? "",
      roomSlug: task.roomSlug ?? "",
      dueDate: task.dueDate ?? "",
    };
  }
  return {
    title: "",
    description: "",
    status: props.initialStatus,
    assigneeId: "",
    roomSlug: "",
    dueDate: "",
  };
}

/** Create / edit form. Mounted fresh each time the dialog opens. */
export function TaskForm({ workspaceId, members, rooms, ...props }: TaskFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: toDefaults({ ...props, workspaceId, members, rooms }),
    mode: "onTouched",
  });

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const closeDialog = useTasksStore((state) => state.closeDialog);

  const editing = props.mode === "edit";

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result =
        props.mode === "edit"
          ? await updateTaskAction({ workspaceId, taskId: props.task.id, ...values })
          : await createTaskAction({ workspaceId, ...values });
      if (!result.ok) {
        if (
          result.field === "title" ||
          result.field === "description" ||
          result.field === "status" ||
          result.field === "assigneeId" ||
          result.field === "roomSlug" ||
          result.field === "dueDate"
        ) {
          setError(result.field, { message: result.message });
        } else {
          setError("root.server", { message: result.message });
        }
        return;
      }
      closeDialog();
      router.refresh();
    } catch (reason) {
      console.error("[task save]", reason);
      setError("root.server", { message: "Couldn't save the task. Try again." });
    }
  });

  const removeTask = async () => {
    if (props.mode !== "edit" || deleting) return;
    setDeleting(true);
    try {
      const result = await deleteTaskAction({ workspaceId, taskId: props.task.id });
      if (!result.ok) {
        setError("root.server", { message: result.message });
        setConfirmingDelete(false);
        return;
      }
      closeDialog();
      router.refresh();
    } catch (reason) {
      console.error("[task delete]", reason);
      setError("root.server", { message: "Couldn't delete the task. Try again." });
      setConfirmingDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField id="task-title" label="Title" error={errors.title?.message}>
        <Input
          {...fieldA11y("task-title", errors.title?.message)}
          data-autofocus
          autoComplete="off"
          placeholder="What needs to be done?"
          {...register("title")}
        />
      </FormField>

      <FormField
        id="task-description"
        label="Description"
        error={errors.description?.message}
      >
        <Textarea
          {...fieldA11y("task-description", errors.description?.message)}
          placeholder="Optional details, links or acceptance criteria"
          {...register("description")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="task-status" label="Status" error={errors.status?.message}>
          <Select
            {...fieldA11y("task-status", errors.status?.message)}
            {...register("status")}
          >
            {STATUS_ORDER.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="task-assignee" label="Assignee">
          <Select id="task-assignee" {...register("assigneeId")}>
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="task-room" label="Room">
          <Select id="task-room" {...register("roomSlug")}>
            <option value="">No room</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.slug}>
                #{room.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="task-due" label="Due date" error={errors.dueDate?.message}>
          <Input
            {...fieldA11y("task-due", errors.dueDate?.message)}
            type="date"
            className="dark:[color-scheme:dark]"
            {...register("dueDate")}
          />
        </FormField>
      </div>

      {errors.root?.server?.message ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="min-h-9">
          <AnimatePresence mode="wait" initial={false}>
            {editing && !confirmingDelete ? (
              <motion.div
                key="delete"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                <Button
                  variant="ghost"
                  size="compact"
                  disabled={deleting || isSubmitting}
                  onClick={() => setConfirmingDelete(true)}
                  className="-ml-3 text-destructive hover:bg-destructive-container"
                >
                  <Trash2 aria-hidden />
                  Delete
                </Button>
              </motion.div>
            ) : null}

            {editing && confirmingDelete ? (
              <motion.div
                key="confirm"
                role="alert"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: easeOut }}
                className="flex items-center gap-2"
              >
                <span className="text-[13px] text-foreground">Delete this task?</span>
                <Button
                  size="compact"
                  disabled={deleting || isSubmitting}
                  loading={deleting}
                  loadingText="Deleting…"
                  onClick={() => void removeTask()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </Button>
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={deleting || isSubmitting}
                  onClick={() => setConfirmingDelete(false)}
                >
                  Keep
                </Button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="ml-auto flex gap-2">
          <Button
            variant="secondary"
            size="compact"
            disabled={deleting || isSubmitting}
            onClick={closeDialog}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="compact"
            disabled={deleting || isSubmitting}
            loading={isSubmitting}
            loadingText={editing ? "Saving…" : "Creating…"}
          >
            {editing ? "Save changes" : "Create task"}
          </Button>
        </div>
      </div>
    </form>
  );
}
