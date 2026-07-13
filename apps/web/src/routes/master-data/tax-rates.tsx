import { createFileRoute } from '@tanstack/react-router'
import { EntityListPage } from '../../framework/components/EntityListPage'
import { TaxRateDefinition } from '../../modules/master-data/TaxRateDefinition'

export const Route = createFileRoute('/master-data/tax-rates')({
  component: TaxRatesPage,
})

function TaxRatesPage() {
  return (
    <EntityListPage schema={TaxRateDefinition} />
  )
}
