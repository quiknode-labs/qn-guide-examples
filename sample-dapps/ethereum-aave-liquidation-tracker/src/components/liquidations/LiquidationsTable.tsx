import { useState } from "react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ExternalLink, Filter, Copy, InfoIcon } from "lucide-react";
import { useLiquidations } from "@/hooks/useLiquidations";
import { TablePagination } from "./TablePagination";
import { FiltersPanel } from "./FiltersPanel";
import { formatAddress, formatNumber, formatUSD, openEtherscan } from "@/lib/utils";
import { LiquidationFilters } from "@/types/liquidation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "@/qn-kit/react";





export function LiquidationsTable() {
  const [page, setPage] = useState(0);
  const [pageSize] = useState(25);
  const [filters, setFilters] = useState<LiquidationFilters>({});
  const [copyStatus, setCopyStatus] = useState<{ [key: string]: boolean }>({});

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyStatus({ ...copyStatus, [text]: true });
      setTimeout(() => {
        setCopyStatus({ ...copyStatus, [text]: false });
      }, 200);
    });
  };



  const { data, isLoading, error, refetch } = useLiquidations({
    page,
    pageSize,
    filters,
  });

  if (error) {
    return (
      <QnErrorState
        title="Error loading liquidations"
        error={error instanceof Error ? error : (error as { message?: string })?.message ?? error}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <section className="qn-section">
      <div className="qn-section__head">
        <div>
          <h2 className="qn-section__title">Liquidations</h2>
          <p className="qn-section__desc">
            Every <code className="qn-mono">LiquidationCall</code> event your Stream delivered, newest first
          </p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              <FiltersPanel filters={filters} onFiltersChange={setFilters} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="rounded-sm border">
        <TooltipProvider>
          <Table className="qn-table--dense">
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Block</TableHead>
                <TableHead>Liquidator</TableHead>
                <TableHead>Liquidated wallet</TableHead>
                <TableHead>Collateral asset</TableHead>
                <TableHead className="is-numeric">Collateral amount</TableHead>
                <TableHead>Debt asset</TableHead>
                <TableHead className="is-numeric">Debt amount</TableHead>
                <TableHead>Transaction</TableHead>
                <TableHead>Receive aToken</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={10} className="py-4">
                    <QnSkeletonRows rows={8} />
                  </TableCell>
                </TableRow>
              ) : !data?.data.length ? (
                <TableRow>
                  <TableCell colSpan={10} className="py-4">
                    <QnEmptyState
                      bordered={false}
                      title="No liquidations match"
                      description="Reset the filters, or check that your Stream is delivering LiquidationCall events to the webhook."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                data?.data.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-mono whitespace-nowrap">
                      <Tooltip>
                        <TooltipTrigger>
                          {format(
                            new Date(event.timestamp),
                            "MMM d, yyyy HH:mm:ss"
                          )}
                        </TooltipTrigger>
                        <TooltipContent>
                          {format(new Date(event.timestamp), "PPPp")}
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() =>
                            openEtherscan("block", event.block_number)
                          }
                        >
                          <span className="font-mono">#{event.block_number}</span>
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() =>
                            openEtherscan("address", event.liquidator_address)
                          }
                        >
                          <span className="font-mono">{formatAddress(event.liquidator_address)}</span>
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className={`h-8 w-8 p-0 transition-colors ${
                            copyStatus[event.liquidator_address]
                              ? "text-up"
                              : ""
                          }`}
                          onClick={() =>
                            copyToClipboard(event.liquidator_address)
                          }
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() =>
                            openEtherscan("address", event.liquidated_wallet)
                          }
                        >
                          <span className="font-mono">{formatAddress(event.liquidated_wallet)}</span>
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className={`h-8 w-8 p-0 transition-colors ${
                            copyStatus[event.liquidated_wallet]
                              ? "text-up"
                              : ""
                          }`}
                          onClick={() =>
                            copyToClipboard(event.liquidated_wallet)
                          }
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>

                    {/* Collateral Asset */}
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="link"
                          size="sm"
                          className="w-fit p-2"
                          onClick={() =>
                            openEtherscan(
                              "address",
                              event.collateral_asset.address
                            )
                          }
                        >
                          {event.collateral_asset.symbol}
                        </Button>
                        <Tooltip>
                          <TooltipTrigger className="cursor-help">
                            <InfoIcon className="h-4 w-4" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Token: {event.collateral_asset.name}</p>
                            <p>Price: ${event.collateral_asset.price}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>

                    {/* Collateral Amount */}
                    <TableCell className="is-numeric font-mono">
                      <div className="flex flex-col">
                        <span>
                          {formatUSD(
                            event.collateral_asset.amount *
                              event.collateral_asset.price
                          )}
                        </span>
                        <span className="text-[13px] text-muted-foreground">
                          {formatNumber(event.collateral_asset.amount)}{" "}
                          {event.collateral_asset.symbol}
                        </span>
                      </div>
                    </TableCell>

                    {/* Debt Asset */}
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="link"
                          size="sm"
                          className="w-fit p-2"
                          onClick={() =>
                            openEtherscan("address", event.debt_asset.address)
                          }
                        >
                          {event.debt_asset.symbol}
                        </Button>
                        <Tooltip>
                          <TooltipTrigger className="cursor-help">
                            <InfoIcon className="h-4 w-4" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Token: {event.debt_asset.name}</p>
                            <p>Price: ${event.debt_asset.price}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>

                    {/* Debt Amount */}
                    <TableCell className="is-numeric font-mono">
                      <div className="flex flex-col">
                        <span>
                          {formatUSD(
                            event.debt_asset.amount * event.debt_asset.price
                          )}
                        </span>
                        <span className="text-[13px] text-muted-foreground">
                          {formatNumber(event.debt_asset.amount)}{" "}
                          {event.debt_asset.symbol}
                        </span>
                      </div>
                    </TableCell>

                    {/* Transaction */}
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="link"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() =>
                            openEtherscan("tx", event.transaction_hash)
                          }
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className={`h-8 w-8 p-0 transition-colors ${
                            copyStatus[event.transaction_hash]
                              ? "text-up"
                              : ""
                          }`}
                          onClick={() =>
                            copyToClipboard(event.transaction_hash)
                          }
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          event.receive_a_token
                            ? "qn-badge qn-badge--success"
                            : "qn-badge"
                        }
                      >
                        {event.receive_a_token ? "Yes" : "No"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TooltipProvider>
      </div>
      <TablePagination
        currentPage={page}
        pageSize={pageSize}
        totalItems={data?.count ?? 0}
        onPageChange={setPage}
      />
    </section>
  );
}
