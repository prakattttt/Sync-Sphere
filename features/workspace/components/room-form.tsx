"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField, fieldA11y } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants";

import { createRoomAction, updateRoomAction } from "../actions";
import { roomFormSchema, type RoomFormValues } from "../schemas";

type Props = { onDone: () => void } & (
  | { mode: "create"; workspaceId: string }
  | { mode: "edit"; roomId: string; initial: { name: string; topic: string } }
);

/** Create or edit a room. Names are lowercased with hyphens, like Discord channels. */
export function RoomForm(props: Props) {
  const router = useRouter();
  const editing = props.mode === "edit";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomFormSchema),
    defaultValues: {
      name: props.mode === "edit" ? props.initial.name : "",
      topic: props.mode === "edit" ? props.initial.topic : "",
      isPrivate: false,
    },
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async (values) => {
    const result =
      props.mode === "edit"
        ? await updateRoomAction({ roomId: props.roomId, name: values.name, topic: values.topic })
        : await createRoomAction({ ...values, workspaceId: props.workspaceId });

    if (!result.ok) {
      const field = result.field === "topic" ? "topic" : "name";
      setError(field, { message: result.message });
      return;
    }
    props.onDone();
    router.push(ROUTES.room(result.slug));
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField
        id="room-name"
        label="Room name"
        error={errors.name?.message}
        footer={
          <p className="type-label-sm text-ink-meta">
            Lowercase, spaces become hyphens: &ldquo;Backend Dev&rdquo; → #backend-dev
          </p>
        }
      >
        <div className="relative">
          <span
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-meta"
          >
            #
          </span>
          <Input
            {...fieldA11y("room-name", errors.name?.message)}
            data-autofocus
            autoComplete="off"
            placeholder="backend-development"
            className="pl-7"
            {...register("name")}
          />
        </div>
      </FormField>

      <FormField id="room-topic" label="Topic (optional)" error={errors.topic?.message}>
        <Input
          {...fieldA11y("room-topic", errors.topic?.message)}
          autoComplete="off"
          placeholder="What is this room for?"
          {...register("topic")}
        />
      </FormField>

      {!editing ? (
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox {...register("isPrivate")} />
          <span className="space-y-0.5">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
              <Lock className="size-3.5" aria-hidden /> Private room
            </span>
            <span className="type-body-sm block text-ink-meta">
              Only you can see it until more people are added.
            </span>
          </span>
        </label>
      ) : null}

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="secondary" onClick={props.onDone} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting} loadingText={editing ? "Saving…" : "Creating…"}>
          {editing ? "Save changes" : "Create room"}
        </Button>
      </div>
    </form>
  );
}
