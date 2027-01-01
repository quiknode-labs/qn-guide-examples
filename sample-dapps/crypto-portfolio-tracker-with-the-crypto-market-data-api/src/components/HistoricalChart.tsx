import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart,
  ChartOptions,
  CategoryScale,
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import "chartjs-adapter-date-fns";

import { useQnChartTheme } from "../qn-kit/adapters/chart";
import { QnEmptyState } from "../qn-kit/react";
import { withAlpha } from "../utils/colorPalette";

import { HistoricalDataEntry } from "../interfaces";

Chart.register(
  CategoryScale,
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface HistoricalChartProps {
  data: HistoricalDataEntry[];
  currency: string;
}

const HistoricalChart: React.FC<HistoricalChartProps> = ({ data }) => {
  // Colours come from the kit tokens and update when the reader switches light and dark.
  const theme = useQnChartTheme();

  if (!data || data.length === 0) {
    return (
      <QnEmptyState
        title="No historical data"
        description="Choose a currency and an interval, then select Get historical chart."
        bordered={false}
      />
    );
  }

  const labels = data.map((entry) => entry.date);
  // const assets = Object.keys(data[0]).filter((key) => key !== "date");

  // Extract the last entry in the data array
  const lastEntry = data[data.length - 1];
  const assets = Object.keys(lastEntry).filter((key) => key !== "date");

  // Sort the assets based on their value in the last entry
  const sortedAssets = assets.sort(
    (a, b) => (lastEntry[b] as number) - (lastEntry[a] as number)
  );

  const datasets = sortedAssets.map((asset, index) => ({
    label: asset,
    data: data.map((entry) => entry[asset] as number),
    // Stacked areas: fill each band down to the one below it, so the tints don't overlap.
    fill: index === 0 ? "origin" : "-1",
    backgroundColor: withAlpha(theme.series[index % theme.series.length], 0.22),
    borderColor: theme.series[index % theme.series.length],
    borderWidth: 1.5,
    pointRadius: 0,
  }));

  const chartData = {
    labels,
    datasets,
  };

  const tick = { color: theme.mutedText, font: { family: theme.fontMono, size: 11 } };
  const options: ChartOptions<"line"> = {
    responsive: true,
    scales: {
      x: {
        type: "time",
        time: {
          unit: "day",
        },
        ticks: tick,
        grid: { color: theme.grid },
        border: { color: theme.axis },
      },
      y: {
        stacked: true,
        ticks: tick,
        grid: { color: theme.grid },
        border: { color: theme.axis },
      },
    },
    plugins: {
      // The card header shows the title ("Historical portfolio value").
      title: {
        display: false,
        text: "Historical Portfolio Value",
      },
      legend: {
        labels: { color: theme.text, font: { family: theme.fontMono, size: 11 }, boxWidth: 10, boxHeight: 10 },
      },
      tooltip: {
        backgroundColor: theme.tooltipBackground,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        titleColor: theme.text,
        bodyColor: theme.text,
        titleFont: { family: theme.fontMono, size: 11 },
        bodyFont: { family: theme.fontMono, size: 12 },
        cornerRadius: 2,
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default HistoricalChart;
