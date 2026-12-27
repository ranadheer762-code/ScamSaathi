import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bell,
  ChevronDown,
  CircleAlert,
  Inbox,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldPlus,
  Users,
} from 'lucide-react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DataTable,
  DropdownMenu,
  EmptyState,
  IconButton,
  Input,
  MobileRecordCard,
  Modal,
  PageHeader,
  Pagination,
  PasswordInput,
  Select,
  Skeleton,
  Spinner,
  StateSwitcher,
  Tabs,
  Textarea,
  useToast,
  type BadgeVariant,
  type DataTableColumn,
} from '@/components/ui';

interface DemoRecord {
  id: string;
  title: string;
  detail: string;
  meta: string;
  source: 'verified-intel' | 'community-report';
  risk: 'high-risk' | 'inconclusive' | 'low-evidence';
  similar: number;
}

const demoRecords: DemoRecord[] = [
  {
    id: 'INV-2026-0418',
    title: 'pay-verify-billing[.]net',
    detail: '12m ago · Utility portal',
    meta: 'Dec 24, 2026',
    source: 'verified-intel',
    risk: 'high-risk',
    similar: 12,
  },
  {
    id: 'INV-2026-0417',
    title: '+1-800-555-0194',
    detail: '1h ago · Courier callback',
    meta: 'Dec 24, 2026',
    source: 'community-report',
    risk: 'inconclusive',
    similar: 3,
  },
  {
    id: 'INV-2026-0412',
    title: 'accounts.legit-bank[.]in',
    detail: 'Yesterday · Domain check',
    meta: 'Dec 23, 2026',
    source: 'verified-intel',
    risk: 'low-evidence',
    similar: 0,
  },
];

const riskVariants: BadgeVariant[] = ['high-risk', 'suspicious', 'inconclusive', 'low-evidence'];
const statusVariants: BadgeVariant[] = [
  'verified-intel',
  'community-report',
  'unverified',
  'under-review',
  'corroborated',
  'rejected',
  'expired',
];

function ShowcaseSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-gutter-md">
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-lg text-on-surface">{title}</h2>
        {description ? (
          <p className="font-body text-body-sm text-on-surface-variant">{description}</p>
        ) : null}
      </div>
      <Card padding="lg" className="flex flex-col gap-gutter-lg">
        {children}
      </Card>
    </section>
  );
}

function OverlayDemo() {
  const { toast, dismiss } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [destructiveOpen, setDestructiveOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [refAttached, setRefAttached] = useState(false);

  useEffect(() => {
    setRefAttached(Boolean(triggerRef.current));
  }, []);

  return (
    <ShowcaseSection
      title="Overlays"
      description="Modal, ConfirmDialog, DropdownMenu and Toast with Escape, focus and viewport handling."
    >
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <Button variant="secondary" onClick={() => setModalOpen(true)}>
          Open modal
        </Button>
        <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
          Open confirm dialog
        </Button>
        <Button variant="secondary" onClick={() => setDestructiveOpen(true)}>
          Open destructive confirm
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast('Anonymized community report submitted as Unverified (Demo).')}
        >
          Show toast
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast('Dismissible toast (optional close button).', {
              duration: 0,
              showCloseButton: true,
            })
          }
        >
          Show dismissible toast
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            const id = toast('This toast stays until dismissed.', { duration: 0, variant: 'error' });
            window.setTimeout(() => dismiss(id), 5000);
          }}
        >
          Show persistent toast
        </Button>

        <DropdownMenu
          ariaLabel="Workspace menu"
          align="start"
          header={
            <div className="flex flex-col gap-0.5">
              <p className="font-label text-label-md text-on-surface">Ananya Kulkarni</p>
              <p className="font-body text-body-sm text-on-surface-variant">Personal Workspace</p>
            </div>
          }
          trigger={
            <Button variant="secondary" size="md" rightIcon={<ChevronDown className="h-4 w-4" aria-hidden="true" />}>
              Workspace menu
            </Button>
          }
          items={[
            { id: 'settings', label: 'Workspace Settings', icon: Settings, href: '/settings' },
            { id: 'privacy', label: 'Privacy Controls', icon: Shield },
            { id: 'disabled', label: 'Archived items', icon: Inbox, disabled: true, separatorBefore: true },
          ]}
          footer={<span className="font-body text-body-sm text-on-surface-variant">Demo menu</span>}
        />

        <DropdownMenu
          ariaLabel="Notification actions"
          align="end"
          trigger={<IconButton icon={Bell} label="Notifications (demo)" showBadge />}
          items={[
            { id: 'mark', label: 'Mark all as read', icon: RefreshCw },
            { id: 'alerts', label: 'Open scam alerts', icon: CircleAlert, href: '/scam-alerts' },
          ]}
        />

        <DropdownMenu
          ariaLabel="Ref merge test menu"
          align="start"
          trigger={
            <button
              ref={triggerRef}
              type="button"
              data-ref-attached={refAttached ? 'true' : 'false'}
              className="inline-flex h-9 items-center justify-center gap-gutter-sm whitespace-nowrap rounded border border-outline bg-surface px-4 font-label text-label-sm font-semibold text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11"
            >
              Ref merge menu
            </button>
          }
          items={[
            {
              id: 'ref-test',
              label: 'Parent ref preserved',
              icon: Settings,
              onSelect: () => toast('Parent ref preserved.'),
            },
          ]}
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit a Community Report"
        description="This preview shows the shared modal frame."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setModalOpen(false);
                toast('Report submitted (Demo).');
              }}
            >
              Submit Report
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input label="Optional URL / phone / email" font="mono" placeholder="e.g., https://example[.]net" />
          <Textarea
            label="Suspicious message or activity"
            placeholder="Describe the suspicious pattern without personal details..."
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          toast('Settings updated.');
        }}
        title="Confirm action"
        description="This is the generic confirmation dialog used by settings and session actions."
        confirmLabel="Confirm"
      />

      <ConfirmDialog
        open={destructiveOpen}
        onClose={() => setDestructiveOpen(false)}
        onConfirm={() => {
          setDestructiveOpen(false);
          toast('Demo action confirmed.');
        }}
        title="Delete your ScamSaathi account?"
        description="This permanently deletes your personal workspace, saved investigation history, and uploaded evidence."
        confirmLabel="Delete Account"
        variant="destructive"
      />
    </ShowcaseSection>
  );
}

export default function ComponentShowcase() {
  const [tableState, setTableState] = useState('default');
  const [previewState, setPreviewState] = useState('default');
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(7);
  const [tabValue, setTabValue] = useState('url');
  const [category, setCategory] = useState('all');

  const columns: DataTableColumn<DemoRecord>[] = [
    {
      id: 'id',
      header: 'Case ID',
      cell: (row) => <span className="font-mono text-mono-md text-on-surface">{row.id}</span>,
      className: 'whitespace-nowrap',
    },
    {
      id: 'artifact',
      header: 'Artifact',
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-mono-md text-on-surface">{row.title}</span>
          <span className="font-body text-body-sm tabular-nums text-on-surface-variant">{row.detail}</span>
        </div>
      ),
    },
    {
      id: 'source',
      header: 'Source',
      cell: (row) => <Badge variant={row.source} />,
      className: 'whitespace-nowrap',
    },
    {
      id: 'risk',
      header: 'Risk Level',
      cell: (row) => <Badge variant={row.risk} />,
      className: 'whitespace-nowrap',
    },
    {
      id: 'action',
      header: 'Action',
      align: 'right',
      headerClassName: 'text-right',
      cell: (row) => (
        <button
          type="button"
          onClick={() => setSelectedRecord(row.id)}
          className="font-label text-label-lg text-on-surface underline decoration-outline transition-colors duration-state-change hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:inline-flex max-sm:min-h-11 max-sm:items-center"
        >
          Inspect
        </button>
      ),
      className: 'whitespace-nowrap',
    },
  ];

  return (
    <main className="min-h-screen bg-surface px-4 py-8 text-on-surface sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-content flex-col gap-section">
        <PageHeader
          breadcrumbs={[{ label: 'Overview', href: '/' }, { label: 'Component preview' }]}
          eyebrow="Phase 02 · Dev only"
          title="ScamSaathi component preview"
          description="Preview of the shared design system components. This page is shown only in development and is not an application screen."
          meta={<Badge variant="neutral" size="sm">Design system</Badge>}
          actions={
            <Button leftIcon={<ShieldPlus className="h-4 w-4" aria-hidden="true" />}>
              New Investigation
            </Button>
          }
        />

        <ShowcaseSection
          title="Buttons"
          description="Primary, secondary, outline, disabled, loading, sizes, and icon buttons."
        >
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
              <Button variant="primary" loading>
                Loading
              </Button>
              <Button variant="secondary" loading loadingText="Saving...">
                Save
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Button size="sm" variant="primary">
                Small
              </Button>
              <Button size="md" variant="primary">
                Medium
              </Button>
              <Button size="lg" variant="primary">
                Large
              </Button>
              <Button size="xl" variant="primary">
                Extra large
              </Button>
              <Button
                variant="primary"
                leftIcon={<ShieldPlus className="h-4 w-4" aria-hidden="true" />}
              >
                With icon
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <IconButton icon={Bell} label="Notifications" showBadge />
              <IconButton icon={Search} label="Search" />
              <IconButton icon={Settings} label="Settings" variant="primary" />
              <IconButton icon={Shield} label="Privacy" variant="ghost" />
              <IconButton icon={RefreshCw} label="Refresh" loading />
              <IconButton icon={Settings} label="Disabled settings" disabled />
            </div>
            <Button variant="primary" fullWidth className="sm:max-w-xs">
              Full width button
            </Button>
          </div>
        </ShowcaseSection>

        <ShowcaseSection
          title="Form controls"
          description="Labels, hints, errors, disabled states, password toggle, and keyboard focus."
        >
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2">
            <Input label="Email address" placeholder="name@organization.com" hint="Use your workspace email." />
            <Input
              label="Email address"
              placeholder="name@organization.com"
              error="Enter a valid email address."
              defaultValue="not-an-email"
            />
            <Input label="Disabled field" placeholder="Unavailable" disabled />
            <Input
              label="Search indicators"
              leadingIcon={Search}
              placeholder="Domain, phone, message hash..."
              inputSize="sm"
            />
            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              error="Password is required."
              autoComplete="new-password"
            />
            <Select
              label="Report category"
              options={[
                { label: 'Phishing', value: 'phishing' },
                { label: 'Financial Fraud', value: 'financial' },
                { label: 'Job Scams', value: 'jobs' },
                { label: 'Delivery Scams', value: 'delivery' },
              ]}
              hint="Choose the closest match."
            />
            <Select
              label="Review status"
              error="Select a review status."
              options={[
                { label: 'All', value: 'all' },
                { label: 'Unverified', value: 'unverified' },
              ]}
            />
            <Textarea
              label="Suspicious message"
              placeholder="Paste the suspicious message excerpt..."
              hint="Maximum 2000 characters."
            />
            <Textarea
              label="Suspicious message"
              defaultValue="Urgent: Your utility connection is scheduled for disconnection tonight."
              error="Remove personal account numbers before submitting."
            />
            <div className="flex flex-col gap-gutter-md">
              <Checkbox label="Remember me" defaultChecked />
              <Checkbox
                label="Anonymous submission"
                description="Your name and workspace identity are never shown publicly."
                variant="boxed"
                defaultChecked
              />
              <Checkbox label="Disabled option" disabled />
              <Checkbox label="Accept terms" error="You must accept the terms to continue." />
            </div>
          </div>
        </ShowcaseSection>

        <ShowcaseSection
          title="Surfaces"
          description="Badges, cards, empty state, spinner, and skeleton."
        >
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-on-surface-variant">Risk classifications</span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {riskVariants.map((variant) => (
                  <Badge key={variant} variant={variant} size="lg" />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {riskVariants.map((variant) => (
                  <Badge key={variant} variant={variant} />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-on-surface-variant">Status labels</span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {statusVariants.map((variant) => (
                  <Badge key={variant} variant={variant} />
                ))}
                <Badge variant="neutral" icon={null}>
                  Demonstration Data
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
              <Card padding="md" className="flex flex-col gap-1">
                <span className="font-title text-title-sm text-on-surface">Default card</span>
                <span className="font-body text-body-sm text-on-surface-variant">Surface with outline border.</span>
              </Card>
              <Card variant="elevated" padding="md" className="flex flex-col gap-1">
                <span className="font-title text-title-sm text-on-surface">Elevated card</span>
                <span className="font-body text-body-sm text-on-surface-variant">Off-white surface.</span>
              </Card>
              <Card variant="interactive" padding="md" className="flex flex-col gap-1">
                <span className="font-title text-title-sm text-on-surface">Interactive card</span>
                <span className="font-body text-body-sm text-on-surface-variant">Hover state included.</span>
              </Card>
            </div>

            <EmptyState
              icon={Inbox}
              title="No matching community reports"
              description="Try adjusting your search terms or clearing active filters."
              action={
                <Button variant="secondary" size="sm">
                  Reset filters
                </Button>
              }
            />

            <div className="flex flex-wrap items-center gap-gutter-lg">
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
              <Spinner label="Loading preview" />
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-3/4" />
            </div>
          </div>
        </ShowcaseSection>

        <OverlayDemo />

        <ShowcaseSection
          title="Tabs and breadcrumbs"
          description="Segmented tabs with panels, filter pills, and breadcrumb navigation."
        >
          <div className="flex flex-col gap-gutter-lg">
            <Breadcrumbs
              items={[
                { label: 'Overview', href: '/' },
                { label: 'Community Reports', href: '/community-reports' },
                { label: 'Report Detail' },
              ]}
            />
            <Tabs
              ariaLabel="Artifact input modes"
              variant="segmented"
              value={tabValue}
              onValueChange={setTabValue}
              listClassName="grid w-full grid-cols-2 gap-gutter-sm sm:grid-cols-4"
              items={[
                {
                  id: 'url',
                  label: 'URL',
                  content: <Input aria-label="Suspicious URL" font="mono" placeholder="https://example.net/login" />,
                },
                {
                  id: 'message',
                  label: 'Message',
                  content: <Textarea aria-label="Suspicious message" placeholder="Paste message text..." />,
                },
                {
                  id: 'phone',
                  label: 'Phone',
                  content: <Input aria-label="Suspicious phone number" font="mono" placeholder="+1-800-555-0194" />,
                },
                {
                  id: 'email',
                  label: 'Email',
                  content: <Input aria-label="Suspicious email" font="mono" placeholder="support@example.com" />,
                },
              ]}
            />
            <Tabs
              ariaLabel="Alert categories"
              variant="pills"
              value={category}
              onValueChange={setCategory}
              items={[
                { id: 'all', label: 'All Alerts' },
                { id: 'financial', label: 'Financial Scams' },
                { id: 'jobs', label: 'Job Scams' },
                { id: 'phishing', label: 'Phishing' },
                { id: 'other', label: 'Other Threats' },
              ]}
            />
          </div>
        </ShowcaseSection>

        <ShowcaseSection
          title="Data table"
          description="Configurable columns, loading and empty states, and stacked mobile cards below 640px."
        >
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">
                Preview state for the table.
              </span>
              <StateSwitcher
                ariaLabel="Table state preview"
                label="View:"
                value={tableState}
                onChange={setTableState}
                options={[
                  { value: 'default', label: 'Default' },
                  { value: 'loading', label: 'Loading' },
                  { value: 'empty', label: 'Empty' },
                ]}
              />
            </div>

            <DataTable
              ariaLabel="Recent investigations"
              columns={columns}
              rowKey={(row) => row.id}
              loading={tableState === 'loading'}
              loadingRows={3}
              rows={tableState === 'empty' ? [] : demoRecords}
              emptyState={
                <EmptyState
                  icon={CircleAlert}
                  title="No matching investigations"
                  description="Try adjusting your search terms or clearing active filters."
                />
              }
              rowClassName={(row) => (row.id === selectedRecord ? 'bg-surface-elevated' : undefined)}
              mobileCard={(row) => (
                <MobileRecordCard
                  identifier={row.id}
                  meta={row.meta}
                  title={row.title}
                  subtitle={row.detail}
                  status={<Badge variant={row.risk} />}
                  extra={`${row.similar} similar`}
                  active={row.id === selectedRecord}
                  actions={[
                    {
                      label: row.id === selectedRecord ? 'Viewing' : 'View report',
                      active: row.id === selectedRecord,
                      onClick: () => setSelectedRecord(row.id),
                    },
                  ]}
                />
              )}
            />
          </div>
        </ShowcaseSection>

        <ShowcaseSection
          title="Pagination"
          description="Summary, rows per page, page numbers, previous and next controls."
        >
          <Pagination
            ariaLabel="Preview pagination"
            page={page}
            pageCount={10}
            totalItems={68}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
          <Pagination
            ariaLabel="Empty pagination"
            page={1}
            pageCount={1}
            totalItems={0}
            pageSize={10}
            onPageChange={setPage}
          />
        </ShowcaseSection>

        <ShowcaseSection
          title="State switcher"
          description="Design-reference control used to preview screen states. Not for production navigation."
        >
          <div className="flex flex-col gap-gutter-md">
            <StateSwitcher
              ariaLabel="Preview state"
              label="State:"
              value={previewState}
              onChange={setPreviewState}
              options={[
                { value: 'default', label: 'Default' },
                { value: 'validation', label: 'Validation' },
                { value: 'loading', label: 'Loading' },
                { value: 'success', label: 'Success' },
              ]}
            />
            <p className="font-body text-body-sm text-on-surface-variant">
              Active preview state: <span className="font-mono text-mono-sm text-on-surface">{previewState}</span>
            </p>
            <div className="flex items-center gap-gutter-sm">
              <Users className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
              <span className="font-body text-body-sm text-on-surface-variant">
                Monochrome Lucide icons throughout.
              </span>
            </div>
          </div>
        </ShowcaseSection>
      </div>
    </main>
  );
}
