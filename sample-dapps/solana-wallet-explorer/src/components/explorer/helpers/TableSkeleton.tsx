import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

interface TableSkeletonProps {
    numRows: number;
    numCols?: number;
}

const TableSkeleton = ({
    numRows,
    numCols = 3
}: TableSkeletonProps) => {
    return (
        Array(numRows).fill({}).map((_, index) => (
            <TableRow key={index}>
                {Array.from({ length: numCols }, (_, col) => (
                    <TableCell key={col}><Skeleton className="h-4" /></TableCell>
                ))}
            </TableRow>
        ))
    )
}

export default TableSkeleton;
