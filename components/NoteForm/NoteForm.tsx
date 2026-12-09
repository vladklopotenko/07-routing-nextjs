"use client";
import { Field, Form, Formik, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createNote } from "@/lib/api";
import { noteTags, type NewNote, type NoteTag } from "@/types/note";
import css from "./NoteForm.module.css";
interface NoteFormProps {
  onCancel: () => void;
  onCreated: () => void;
}
const initialValues: NewNote = { title: "", content: "", tag: "Todo" };
const schema = Yup.object({
  title: Yup.string().trim().min(3).max(50).required(),
  content: Yup.string().max(500),
  tag: Yup.mixed<NoteTag>()
    .oneOf([...noteTags])
    .required(),
});
export default function NoteForm({ onCancel, onCreated }: NoteFormProps) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["notes"] });
      onCreated();
    },
  });
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={schema}
      onSubmit={async (values) => {
        try {
          await mutation.mutateAsync({ ...values, title: values.title.trim() });
        } catch {
          /* Render the mutation error below. */
        }
      }}
    >
      <Form className={css.form}>
        <div className={css.formGroup}>
          <label htmlFor="title">Title</label>
          <Field id="title" name="title" type="text" className={css.input} />
          <ErrorMessage component="span" name="title" className={css.error} />
        </div>
        <div className={css.formGroup}>
          <label htmlFor="content">Content</label>
          <Field
            as="textarea"
            id="content"
            name="content"
            rows={8}
            className={css.textarea}
          />
          <ErrorMessage component="span" name="content" className={css.error} />
        </div>
        <div className={css.formGroup}>
          <label htmlFor="tag">Tag</label>
          <Field as="select" id="tag" name="tag" className={css.select}>
            {noteTags.map((tag) => (
              <option key={tag}>{tag}</option>
            ))}
          </Field>
          <ErrorMessage component="span" name="tag" className={css.error} />
        </div>
        {mutation.isError && (
          <p className={css.error} role="alert">
            Could not create the note. {mutation.error.message}
          </p>
        )}
        <div className={css.actions}>
          <button type="button" className={css.cancelButton} onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className={css.submitButton}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Creating…" : "Create note"}
          </button>
        </div>
      </Form>
    </Formik>
  );
}
