import { createFileRoute } from '@tanstack/react-router'
import { EntityListPage } from '../../framework/components/EntityListPage'
import { CategoryDefinition } from '../../modules/master-data/CategoryDefinition'

export const Route = createFileRoute('/master-data/categories')({
  component: CategoriesPage,
})

function CategoriesPage() {
  return (
    <EntityListPage schema={CategoryDefinition} />
  )
}
