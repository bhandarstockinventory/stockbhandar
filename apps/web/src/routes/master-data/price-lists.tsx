import { createFileRoute } from '@tanstack/react-router'
import { EntityListPage } from '../../framework/components/EntityListPage'
import { PriceListDefinition } from '../../modules/master-data/PriceListDefinition'

export const Route = createFileRoute('/master-data/price-lists')({
  component: PriceListsPage,
})

function PriceListsPage() {
  return (
    <EntityListPage schema={PriceListDefinition} />
  )
}
