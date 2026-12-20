import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import SecondaryButton from '../../SecondaryButton/SecondaryButton';
import './DataTable.css';

function buildRangeLabel(pageIndex: number, pageSize: number, totalCount: number): string {
    if (totalCount === 0) {
        return 'No results';
    }

    const firstNumber = pageIndex * pageSize + 1;
    const lastNumber = Math.min((pageIndex + 1) * pageSize, totalCount);

    return `${firstNumber}–${lastNumber} of ${totalCount}`;
}

interface DataTableProps<TRow> {
    columns: ColumnDef<TRow, unknown>[];
    data: TRow[];
    totalCount: number;
    pageIndex: number;
    pageSize: number;
    isLoading: boolean;
    isFetching: boolean;
    emptyMessage: string;
    getRowId: (row: TRow) => string;
    onPageChange: (pageIndex: number) => void;
}

function DataTable<TRow>({
    columns,
    data,
    totalCount,
    pageIndex,
    pageSize,
    isLoading,
    isFetching,
    emptyMessage,
    getRowId,
    onPageChange,
}: DataTableProps<TRow>) {
    const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
    const table = useReactTable({
        columns,
        data,
        pageCount,
        state: {
            pagination: {
                pageIndex,
                pageSize,
            },
        },
        manualPagination: true,
        getRowId,
        getCoreRowModel: getCoreRowModel(),
    });
    const skeletonRowIndexes = Array.from({ length: pageSize }, (_, rowIndex) => rowIndex);

    return (
        <div className="data-table">
            <div className="data-table-scroll">
                <table className="data-table-table" aria-busy={isLoading || isFetching}>
                    <thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <th key={header.id} scope="col" className="data-table-heading">
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody className="data-table-body" data-is-dimmed={isFetching && !isLoading}>
                        {isLoading && skeletonRowIndexes.map((rowIndex) => (
                            <tr key={rowIndex} aria-hidden="true">
                                {columns.map((_, columnIndex) => (
                                    <td key={columnIndex} className="data-table-cell">
                                        <span className="data-table-skeleton" />
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {!isLoading && table.getRowModel().rows.map((row) => (
                            <tr key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="data-table-cell">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {!isLoading && data.length === 0 && <p className="data-table-empty">{emptyMessage}</p>}
            <nav className="data-table-pager" aria-label="Pages">
                <span className="data-table-page-label">{buildRangeLabel(pageIndex, pageSize, totalCount)}</span>
                <div className="data-table-pager-buttons">
                    <SecondaryButton isBusy={pageIndex === 0} onClick={() => onPageChange(pageIndex - 1)}>
                        Previous
                    </SecondaryButton>
                    <SecondaryButton isBusy={pageIndex + 1 >= pageCount} onClick={() => onPageChange(pageIndex + 1)}>
                        Next
                    </SecondaryButton>
                </div>
            </nav>
        </div>
    );
}

export default DataTable;
