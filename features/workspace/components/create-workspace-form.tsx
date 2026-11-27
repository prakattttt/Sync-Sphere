"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormField, fieldA11y } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/constants";

import { createWorkspaceAction } from "../actions";
import { createWorkspaceSchema, type CreateWorkspaceValues } from "../schemas";

type Props = {
  /** Called after the workspace exists (e.g. to close a dialog). */
  onDone?: () => void;
  onCancel?: () => void;
};

/** Name -> workspace. The server adds you as owner and creates #general. */
export function CreateWorkspaceForm({ onDone, onCancel }: Props) {
  const router = useRouter();
  const submittingRef = useRef(false);
  const [creating, setCreating] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateWorkspaceValues>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: { name: "" },
    mode: "onTouched",
  });

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (submittingRef.current) {
      event.preventDefault();
      return;
    }
    submittingRef.current = true;
    setCreating(true);

    const submit = handleSubmit(
      async (values) => {
        const result = await createWorkspaceAction(values);
        if (!result.ok) {
          submittingRef.current = false;
          setCreating(false);
          setError("name", { message: result.message });
          return;
        }
        onDone?.();
        router.push(ROUTES.workspace);
        router.refresh();
      },
      () => {
        submittingRef.current = false;
        setCreating(false);
      },
    );

    void submit(event).catch((error: unknown) => {
      console.error("[workspace creation]", error);
      submittingRef.current = false;
      setCreating(false);
      setError("root.server", {
        message: "Couldn't create the workspace. Try again.",
      });
    });
  };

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
      <p className="type-body-sm text-ink-meta">
        You&apos;ll be the owner. We&apos;ll add a <span className="type-code-sm">#general</span> room to get you started.
      </p>
      {errors.root?.server?.message ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.server.message}
        </p>
      ) : null}
      <div className="flex justify-end gap-2 pt-1">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          disabled={isSubmitting || creating}
          loading={isSubmitting || creating}
          loadingText="Creating…"
        >
          Create workspace
        </Button>
      </div>
    </form>
  );
}
