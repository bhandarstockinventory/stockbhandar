import { createFileRoute } from '@tanstack/react-router'
import { EntityListPage } from '../../framework/components/EntityListPage'
import { BarcodeDefinition } from '../../modules/master-data/BarcodeDefinition'

export const Route = createFileRoute('/master-data/barcodes')({
  component: BarcodesPage,
})

function BarcodesPage() {
  return (
    <EntityListPage schema={BarcodeDefinition} />
  )
}
