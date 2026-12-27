"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormField, fieldA11y } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants";
import type { WorkspaceInsert } from "../types";
import { workspaceInsertSchema } from "../schema";
import { createWorkspace } from "../actions/workspace.actions";
import { slugify } from "../utils/slugify";

type Props = {
  /** Called after the workspace exists (e.g. to close a dialog). */
  onDone?: () => void;
  onCancel?: () => void;
};

type WorkspaceFormValues = Omit<WorkspaceInsert, "slug">;

export function CreateWorkspaceForm({ onDone, onCancel }: Props) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceInsertSchema.omit({ slug: true })),
    defaultValues: { name: "", description: "" },
    mode: "onChange",
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await createWorkspace({
        ...values,
        slug: slugify(values.name),
      });

      if (!result.ok) {
        setError("name", { message: result.message });
        return;
      }

      onDone?.();
      router.push(ROUTES.workspace);
      router.refresh();
    } catch (error) {
      console.error("[workspace creation]", error);
      setError("root.server", {
        message: "Couldn't create the workspace. Try again.",
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField
        id="workspace-name"
        label="Workspace name"
        error={errors.name?.message}
      >
        <Input
          {...fieldA11y("workspace-name", errors.name?.message)}
          data-autofocus
          autoComplete="off"
          placeholder="Workspace name"
          {...register("name")}
        />
      </FormField>
      <FormField
        id="workspace-description"
        label="Workspace description"
        error={errors.description?.message}
      >
        <Input
          {...fieldA11y("workspace-description", errors.description?.message)}
          data-autofocus
          autoComplete="off"
          placeholder="Workspace description"
          {...register("description")}
        />
      </FormField>

      <p className="type-body-sm text-ink-meta">
        You&apos;ll be the owner. We&apos;ll add a{" "}
        <span className="type-code-sm">#general</span> room to get you started.
      </p>

      {errors.root?.server?.message ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}

      <div className="flex justify-end gap-2 pt-1">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        ) : null}

        <Button
          type="submit"
          disabled={isSubmitting}
          loading={isSubmitting}
          loadingText="Creating…"
        >
          Create workspace
        </Button>
      </div>
    </form>
  );
}
