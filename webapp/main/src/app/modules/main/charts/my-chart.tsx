import React, { useEffect, useState, useMemo } from 'react';
import * as echarts from 'echarts/core';
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components';
import { LineChart, BarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import ReactEChartsCore from 'echarts-for-react/lib/core';

echarts.use([TitleComponent, TooltipComponent, LegendComponent, GridComponent, LineChart, BarChart, CanvasRenderer]);

const MyChart = props => {
  const options = useMemo(
    () => ({
      title: {
        text: '信息统计',
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['良好行为', '不良行为', '总量'],
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: ['3月', '4月', '5月', '6月', '7月', '8月'],
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '良好行为',
          type: 'line',
          data: [22, 18, 19, 23, 29, 33],
        },
        {
          name: '不良行为',
          type: 'line',
          data: [15, 23, 20, 15, 19, 23],
        },
        {
          name: '总量',
          type: 'bar',
          data: [37, 41, 39, 38, 48, 56],
          barWidth: '50%',
        },
      ],
    }),
    []
  );
  return <ReactEChartsCore echarts={echarts} option={options} />;
};

export default MyChart;
