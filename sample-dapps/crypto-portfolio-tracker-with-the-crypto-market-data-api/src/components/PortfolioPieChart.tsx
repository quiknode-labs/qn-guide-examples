// src/components/PortfolioPieChart.tsx
import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart, registerables } from "chart.js";
import { PortfolioHolding } from "../interfaces";
import { useQnChartTheme } from "../qn-kit/adapters/chart";
import { QnEmptyState } from "../qn-kit/react";

Chart.register(...registerables);

interface PortfolioPieChartProps {
  holdings: PortfolioHolding[];
  exchangeRates: { [key: string]: number };
  currency: string;
}

const PortfolioPieChart: React.FC<PortfolioPieChartProps> = ({
  holdings,
  exchangeRates,
  currency,
}) => {
  // Colours come from the kit tokens and update when the reader switches light and dark.
  const theme = useQnChartTheme();

  if (!holdings || holdings.length === 0 || !exchangeRates) {
    return <QnEmptyState title="No data available" description="Add a holding to see how your portfolio splits." bordered={false} />;
  }

  const sortedHoldings = [...holdings].sort((a, b) => {
    const valueA = a.amount * (exchangeRates[`${a.asset}-${currency}`] || 0);
    const valueB = b.amount * (exchangeRates[`${b.asset}-${currency}`] || 0);
    return valueB - valueA;
  });

  const labels = sortedHoldings.map((holding) => holding.asset);
  const data = sortedHoldings.map(
    (holding) =>
      holding.amount * (exchangeRates[`${holding.asset}-${currency}`] || 0)
  );

  const totalValue = data.reduce((acc, value) => acc + value, 0);

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: theme.series,
        borderColor: theme.background,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      // The card header shows the title ("Portfolio chart").
      title: {
        display: false,
        text: "Portfolio Chart",
      },
      legend: {
        position: "bottom" as const,
        labels: { color: theme.text, font: { family: theme.fontMono, size: 11 }, boxWidth: 10, boxHeight: 10 },
      },
      tooltip: {
        backgroundColor: theme.tooltipBackground,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        titleColor: theme.text,
        bodyColor: theme.text,
        bodyFont: { family: theme.fontMono, size: 12 },
        cornerRadius: 2,
        callbacks: {
          /* eslint-disable  @typescript-eslint/no-explicit-any */
          label: function (context: any) {
            const value = context.raw;
            const percentage = ((value / totalValue) * 100).toFixed(2);
            return `$${value.toFixed(2)} (${percentage}%)`;
          },
        },
      },
    },
  };

  return <Pie data={chartData} options={options} />;
};

export default PortfolioPieChart;
