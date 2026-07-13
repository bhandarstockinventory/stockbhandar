import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@app/ui";

import type { EntityDefinition } from "../schema";
import { EntityTable } from "./EntityTable";
import { EntityDrawer } from "./EntityDrawer";
import { EntityForm } from "./EntityForm";
import { Permission } from "../Permission";

interface EntityListPageProps<T> {
  schema: EntityDefinition<T>;
}

export function EntityListPage<T>({ schema }: EntityListPageProps<T>) {
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editingEntity, setEditingEntity] = React.useState<T | null>(null);

  // 1. Data Fetching
  const { data, isLoading } = useQuery({
    queryKey: [schema.api.baseKey],
    queryFn: () => schema.api.fetchList(),
  });

  // 2. Mutations
  const createMutation = useMutation({
    mutationFn: schema.api.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [schema.api.baseKey] });
      setDrawerOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (variables: { id: string | number; data: Partial<T> }) =>
      schema.api.update(variables.id, variables.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [schema.api.baseKey] });
      setDrawerOpen(false);
    },
  });

  // 3. Handlers
  const handleCreateNew = () => {
    setEditingEntity(null);
    setDrawerOpen(true);
  };

  const handleRowClick = (row: T) => {
    setEditingEntity(row);
    setDrawerOpen(true);
  };

  const handleSubmit = async (formData: Partial<T>) => {
    if (editingEntity) {
      const id = (editingEntity as any)[schema.primaryKey];
      await updateMutation.mutateAsync({ id, data: formData });
    } else {
      await createMutation.mutateAsync(formData);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{schema.title}</h2>
          <p className="text-sm text-muted-foreground">
            Manage your {schema.title.toLowerCase()}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Permission-gated Create Button */}
          <Permission permission={schema.permissions.create}>
            <Button onClick={handleCreateNew}>
              <Plus className="mr-2 h-4 w-4" />
              New {schema.entity}
            </Button>
          </Permission>
        </div>
      </div>

      {/* Main Table */}
      <EntityTable
        columns={schema.columns}
        data={data?.data || []}
        isLoading={isLoading}
        onRowClick={handleRowClick}
      />

      {/* Mutation Drawer */}
      <EntityDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editingEntity ? `Edit ${schema.entity}` : `New ${schema.entity}`}
      >
        <EntityForm
          schema={schema}
          initialData={editingEntity || undefined}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      </EntityDrawer>
    </div>
  );
}
