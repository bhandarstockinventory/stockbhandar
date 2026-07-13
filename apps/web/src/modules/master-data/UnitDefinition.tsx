import { z } from "zod";
import type { EntityDefinition } from "../../framework/schema";
import { Scale } from "lucide-react";

import { fetchApi } from "../../lib/api";

export interface Unit {
  id: number;
  name: string;
  abbreviation: string;
  precision: number;
}

export const UnitDefinition: EntityDefinition<Unit> = {
  entity: "Unit",
  title: "Units of Measure",
  primaryKey: "id",
  icon: Scale,
  
  api: {
    baseKey: "units",
    fetchList: async () => {
      return fetchApi('/units');
    },
    fetchOne: async (id) => {
      return fetchApi(`/units/${id}`);
    },
    create: async (data: any) => {
      // Map frontend `allowFractions` to `precision`
      const precision = data.allowFractions ? 2 : 0;
      return fetchApi('/units', {
        method: 'POST',
        body: JSON.stringify({ name: data.name, abbreviation: data.shortName, precision })
      });
    },
    update: async (id, data: any) => {
      const precision = data.allowFractions ? 2 : 0;
      return fetchApi(`/units/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: data.name, abbreviation: data.shortName, precision })
      });
    },
    delete: async (id) => {
      return fetchApi(`/units/${id}`, { method: 'DELETE' });
    }
  },

  columns: [
    { accessorKey: "name", header: "Unit Name" },
    { accessorKey: "abbreviation", header: "Short Name (Code)" },
    { 
      accessorKey: "precision", 
      header: "Fractions Allowed",
      cell: ({ row }) => (row.original.precision > 0) ? "Yes" : "No"
    },
  ],

  formSchema: z.object({
    name: z.string().min(2, "Name is required"),
    shortName: z.string().min(1, "Short name is required"),
    allowFractions: z.boolean().default(false),
  }),

  formFields: [
    { name: "name", label: "Unit Name", type: "text", required: true, placeholder: "e.g. Kilograms" },
    { name: "shortName", label: "Short Name", type: "text", required: true, placeholder: "e.g. KG" },
    { name: "allowFractions", label: "Allow Fractions (e.g. 1.5 KG)", type: "switch" }
  ],

  permissions: {
    read: "units:view",
    create: "units:create",
    update: "units:update",
    delete: "units:delete",
  }
};
