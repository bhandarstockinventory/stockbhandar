import { createFileRoute } from '@tanstack/react-router'
import { EntityListPage } from '../../framework/components/EntityListPage'
import { UnitDefinition } from '../../modules/master-data/UnitDefinition'

export const Route = createFileRoute('/master-data/units')({
  component: UnitsPage,
})

function UnitsPage() {
  return (
    <EntityListPage schema={UnitDefinition} />
  )
}
