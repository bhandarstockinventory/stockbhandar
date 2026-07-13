import React, { useState } from 'react';
import { useFormEngine } from '../../../framework/FormEngine';
import { Input, Button, Label } from '@app/ui';
import { commandBus } from '@app/platform';
import { timelineProjection, directoryProjection } from '../CrmModule';
import { formatDistanceToNow } from 'date-fns'; // Requires date-fns, but we will mock it

interface CustomerDrawerProps {
  customerId?: string;
  initialTab?: string;
}

export function CustomerDrawer({ customerId, initialTab = 'overview' }: CustomerDrawerProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [noteContent, setNoteContent] = useState('');

  const existingCustomer = customerId ? directoryProjection.getById(customerId) : null;
  const initialFirstName = existingCustomer?.name ? existingCustomer.name.split(' ')[0] : '';
  const initialLastName = existingCustomer?.name ? existingCustomer.name.split(' ').slice(1).join(' ') : '';

  const form = useFormEngine({
    defaultValues: {
      firstName: initialFirstName,
      lastName: initialLastName,
      phone: existingCustomer?.phone || '',
      email: existingCustomer?.email || '',
      type: 'INDIVIDUAL'
    },
    validate: (values) => {
      const errors: any = {};
      if (!values.firstName) errors.firstName = 'First Name is required';
      return errors;
    },
    onSubmit: async (values) => {
      if (customerId) {
        await commandBus.execute({
          type: 'UpdateCustomerProfile',
          payload: { customerId, updates: values }
        });
      } else {
        await commandBus.execute({
          type: 'CreateCustomer',
          payload: values
        });
      }
    }
  });

  const handleAddNote = async () => {
    if (!noteContent.trim() || !customerId) return;
    await commandBus.execute({
      type: 'AddCustomerNote',
      payload: { customerId, content: noteContent }
    });
    setNoteContent('');
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    ...(customerId ? [
      { id: 'history', label: 'Purchase History' },
      { id: 'timeline', label: 'Timeline' },
      { id: 'notes', label: 'Notes' },
      { id: 'loyalty', label: 'Loyalty' }
    ] : [])
  ];

  return (
    <div className="flex flex-col h-full -mx-6 -mt-4">
      {/* Tab Navigation */}
      <div className="flex border-b border-border px-6 pt-2 bg-muted/30">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id 
                ? 'border-primary text-primary' 
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-lg border-b border-border pb-2">Profile Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>First Name</Label>
                <Input value={form.values.firstName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('firstName', e.target.value)} />
                {form.errors.firstName && <span className="text-xs text-destructive">{form.errors.firstName}</span>}
              </div>
              <div className="space-y-1">
                <Label>Last Name</Label>
                <Input value={form.values.lastName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('lastName', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Phone Number</Label>
                <Input value={form.values.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('phone', e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Email Address</Label>
                <Input type="email" value={form.values.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.handleChange('email', e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">Account Type</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={form.values.type} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => form.handleChange('type', e.target.value)}>
                <option value="INDIVIDUAL">Individual</option>
                <option value="BUSINESS">Business</option>
              </select>
            </div>
          </div>
        )}

        {/* TAB: TIMELINE */}
        {activeTab === 'timeline' && customerId && (
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
             {timelineProjection.getTimeline(customerId).map(entry => (
               <div key={entry.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                 {/* Timeline Node */}
                 <div className="flex items-center justify-center w-4 h-4 rounded-full border border-border bg-muted text-muted-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
                 
                 {/* Card */}
                 <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-4 rounded-lg border border-border bg-card shadow-sm">
                   <div className="flex justify-between items-start mb-1">
                     <span className="font-semibold text-sm text-foreground">{entry.title}</span>
                     <time className="text-xs font-mono text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleDateString()}
                     </time>
                   </div>
                   <div className="text-sm text-muted-foreground">{entry.description}</div>
                 </div>
               </div>
             ))}
             {timelineProjection.getTimeline(customerId).length === 0 && (
               <p className="text-center text-sm text-muted-foreground mt-8">No timeline events recorded yet.</p>
             )}
          </div>
        )}

        {/* TAB: NOTES */}
        {activeTab === 'notes' && customerId && (
          <div className="space-y-4 flex flex-col h-full">
            <div className="flex-1 bg-muted/30 rounded border border-border p-4 overflow-auto space-y-4">
              {timelineProjection.getTimeline(customerId).filter(e => e.type === 'NOTE').map(note => (
                <div key={note.id} className="bg-card border border-border rounded p-3 text-sm shadow-sm">
                  <p className="text-foreground">{note.description}</p>
                  <span className="text-xs text-muted-foreground mt-2 block border-t border-border pt-2">
                    Added {new Date(note.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
              {timelineProjection.getTimeline(customerId).filter(e => e.type === 'NOTE').length === 0 && (
                <p className="text-xs text-muted-foreground text-center mt-4">No notes found.</p>
              )}
            </div>
            
            <div className="flex gap-2 items-end pt-2">
              <textarea 
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Add a new note..."
                value={noteContent}
                onChange={e => setNoteContent(e.target.value)}
              />
              <Button onClick={handleAddNote} disabled={!noteContent.trim()}>Add</Button>
            </div>
          </div>
        )}

        {/* TAB STUBS */}
        {(activeTab === 'history' || activeTab === 'loyalty') && (
          <div className="flex items-center justify-center h-48 text-neutral-500 italic">
            {tabMap[activeTab]} view will be implemented in subsequent phases.
          </div>
        )}
      </div>

      {/* Action Footer (Only active when Overview is selected and dirty) */}
      {activeTab === 'overview' && (
        <div className="p-4 border-t border-border flex justify-end gap-3 bg-muted/50">
          <span className="text-xs text-muted-foreground self-center mr-auto">
            {form.isDirty ? 'Unsaved changes' : 'All changes saved'}
          </span>
          <Button variant="secondary" onClick={() => form.reset()} disabled={!form.isDirty}>Discard</Button>
          <Button onClick={form.handleSubmit} disabled={!form.isDirty || form.isSubmitting}>
            {form.isSubmitting ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      )}
    </div>
  );
}

const tabMap: Record<string, string> = {
  history: 'Purchase History',
  loyalty: 'Loyalty Program'
};
