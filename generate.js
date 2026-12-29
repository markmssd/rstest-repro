import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const [specs = 800, testsPerSpec = 10] = process.argv.slice(2).map(Number);

rmSync('src', { recursive: true, force: true });
rmSync('tests', { recursive: true, force: true });
mkdirSync('src', { recursive: true });
mkdirSync('tests', { recursive: true });

const component = (i) => `import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

export interface Row${i} {
  id: number;
  name: string;
  status: 'Active' | 'Paused';
}

interface Props {
  rows: Row${i}[];
  onSave: (row: Row${i}) => void;
}

export const Feature${i} = ({ rows, onSave }: Props) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const [editing, setEditing] = useState<Row${i} | null>(null);
  const [draft, setDraft] = useState<Row${i} | null>(null);
  const visible = useMemo(() => rows.filter((row) => row.name.includes(search)), [rows, search]);

  const toggle = (id: number) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const open = (row: Row${i}) => {
    setEditing(row);
    setDraft(row);
  };

  return (
    <Box sx={{ padding: 2 }}>
      <Typography variant="h5">Feature ${i}</Typography>
      <TextField label="Search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <Typography>{selected.length} selected</Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Select</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {visible.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <Checkbox
                  checked={selected.includes(row.id)}
                  onChange={() => toggle(row.id)}
                  slotProps={{ input: { 'aria-label': \`Select \${row.name}\` } }}
                />
              </TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>
                <Tooltip title={\`\${row.name} is \${row.status.toLowerCase()}\`}>
                  <Chip label={row.status} color={row.status === 'Active' ? 'success' : 'default'} />
                </Tooltip>
              </TableCell>
              <TableCell>
                <Button onClick={() => open(row)}>Edit {row.name}</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog open={editing !== null} onClose={() => setEditing(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit {editing?.name}</DialogTitle>
        <DialogContent dividers>
          {draft && (
            <>
              <TextField
                label="Name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
              <TextField
                select
                label="Status"
                value={draft.status}
                onChange={(event) => setDraft({ ...draft, status: event.target.value as Row${i}['status'] })}
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Paused">Paused</MenuItem>
              </TextField>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (draft) {
                onSave(draft);
              }
              setEditing(null);
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
`;

const scenarios = [
  (i, n) => `  it('renders every row (${n})', () => {
    render(<Feature${i} rows={rows} onSave={mockFn()} />);
    expect(screen.getByRole('heading', { name: 'Feature ${i}' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(rows.length + 1);
  });`,
  (i, n) => `  it('filters rows by name (${n})', async () => {
    render(<Feature${i} rows={rows} onSave={mockFn()} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'Item ${n % 9}');
    expect(screen.getByRole('button', { name: 'Edit Item ${n % 9}' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Item ${(n % 9) + 1}' })).not.toBeInTheDocument();
  });`,
  (i, n) => `  it('selects rows (${n})', async () => {
    render(<Feature${i} rows={rows} onSave={mockFn()} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Item ${n % 20}' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Item ${(n + 1) % 20}' }));
    expect(screen.getByText('2 selected')).toBeInTheDocument();
  });`,
  (i, n) => `  it('saves an edited name (${n})', async () => {
    const onSave = mockFn();
    render(<Feature${i} rows={rows} onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit Item ${n % 20}' }));
    const dialog = await screen.findByRole('dialog');
    const name = within(dialog).getByRole('textbox', { name: 'Name' });
    await userEvent.clear(name);
    await userEvent.type(name, 'Renamed ${n}');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ id: ${n % 20}, name: 'Renamed ${n}' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });`,
  (i, n) => `  it('changes the status (${n})', async () => {
    const onSave = mockFn();
    render(<Feature${i} rows={rows} onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit Item ${n % 20}' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('combobox', { name: 'Status' }));
    await userEvent.click(await screen.findByRole('option', { name: '${n % 2 ? 'Active' : 'Paused'}' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ status: '${n % 2 ? 'Active' : 'Paused'}' }));
  });`,
  (i, n) => `  it('cancels the edit (${n})', async () => {
    const onSave = mockFn();
    render(<Feature${i} rows={rows} onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit Item ${n % 20}' }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onSave).not.toHaveBeenCalled();
  });`,
  (i, n) => `  it('shows the status in a tooltip (${n})', async () => {
    render(<Feature${i} rows={rows} onSave={mockFn()} />);
    await userEvent.hover(screen.getAllByText('${n % 2 ? 'Paused' : 'Active'}')[0]);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('${n % 2 ? 'Paused' : 'Active'}'.toLowerCase());
  });`,
];

const spec = (i) => `import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Feature${i}, type Row${i} } from '../src/feature-${i}';

declare const mockFn: <T extends (...args: never[]) => unknown>() => T;

const rows: Row${i}[] = Array.from({ length: 20 }, (_, id) => ({
  id,
  name: \`Item \${id}\`,
  status: id % 2 ? 'Paused' : 'Active',
}));

describe('Feature ${i}', () => {
${Array.from({ length: testsPerSpec }, (_, n) => scenarios[n % scenarios.length](i, n + i)).join('\n\n')}
});
`;

for (let i = 0; i < specs; i += 1) {
  writeFileSync(`src/feature-${i}.tsx`, component(i));
  writeFileSync(`tests/feature-${i}.test.tsx`, spec(i));
}

console.log(`Wrote ${specs} test files with ${testsPerSpec} tests each.`);
