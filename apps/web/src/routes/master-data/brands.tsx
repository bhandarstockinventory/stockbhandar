import { createFileRoute } from '@tanstack/react-router'
import { EntityListPage } from '../../framework/components/EntityListPage'
import { BrandDefinition } from '../../modules/master-data/BrandDefinition'

export const Route = createFileRoute('/master-data/brands')({
  component: BrandsPage,
})

function BrandsPage() {
  return (
    <EntityListPage schema={BrandDefinition} />
  )
}
