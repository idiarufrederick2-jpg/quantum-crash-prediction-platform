import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

interface CrashChartProps {
  data: number[];
  labels: string[];
}

export function CrashChart({ data, labels }: CrashChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Destroy existing chart
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Crash Points',
          data: data,
          borderColor: 'hsl(39, 85%, 59%)', // warning color
          backgroundColor: 'hsla(39, 85%, 59%, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: 'hsl(39, 85%, 59%)',
          pointBorderColor: 'hsl(39, 85%, 59%)',
          pointRadius: 4,
          pointHoverRadius: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'hsl(217, 76%, 19%)', // accent color
            },
            ticks: {
              color: 'hsl(210, 4%, 64%)', // muted color
              callback: function(value) {
                return value + 'x';
              }
            }
          },
          x: {
            grid: {
              color: 'hsl(217, 76%, 19%)', // accent color
            },
            ticks: {
              color: 'hsl(210, 4%, 64%)', // muted color
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index',
        },
      }
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [data, labels]);

  return (
    <div className="h-64 relative">
      <canvas ref={canvasRef} />
    </div>
  );
}
