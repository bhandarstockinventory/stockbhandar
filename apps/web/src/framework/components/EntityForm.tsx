
import { useForm } from "react-hook-form";
import type { DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, Button } from "@app/ui";
import type { EntityDefinition } from "../schema";
import { FieldRegistry } from "../form/FieldRegistry";

interface EntityFormProps<T> {
  schema: EntityDefinition<T>;
  initialData?: Partial<T>;
  onSubmit: (data: Partial<T>) => Promise<void>;
  isSubmitting?: boolean;
}

export function EntityForm<T>({ schema, initialData, onSubmit, isSubmitting }: EntityFormProps<T>) {
  const form = useForm({
    resolver: zodResolver(schema.formSchema as any),
    defaultValues: (initialData || {}) as DefaultValues<any>,
  });

  const handleSubmit = async (values: any) => {
    await onSubmit(values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid gap-4">
          {schema.formFields.map((field) => {
            // Dynamically resolve the renderer from the Registry
            const Renderer = (FieldRegistry as any)[field.type] || FieldRegistry.text;
            
            return (
              <Renderer
                key={field.name}
                name={field.name}
                label={field.label}
                placeholder={field.placeholder}
                options={field.options}
                required={field.required}
              />
            );
          })}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
