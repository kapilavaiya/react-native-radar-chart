import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  G,
  Path,
  Polyline,
  Text,
  TSpan,
} from 'react-native-svg';

import { createStyles } from './styles';
import {
  RadarChartProps,
  KeyType,
} from './types';

function initPath(points: Array<[number, number]>): string {
  if (points.length === 0) {
    return '';
  }

  let d =
    'M' +
    (points[0]?.[0]?.toFixed(4) ?? '') +
    ',' +
    (points[0]?.[1]?.toFixed(4) ?? '');
  for (let i = 1; i < points.length; i++) {
    d +=
      'L' +
      (points[i]?.[0]?.toFixed(4) ?? '') +
      ',' +
      (points[i]?.[1]?.toFixed(4) ?? '');
  }

  return d + 'z';
}

function posX(angle: number, distance: number, graphSize: number): number {
  return Math.cos(angle - Math.PI / 2) * distance * graphSize;
}

function posY(angle: number, distance: number, graphSize: number): number {
  return Math.sin(angle - Math.PI / 2) * distance * graphSize;
}

function wrapText(
  text: string,
  maxLines: number = 2,
): string[] {
  const words = text.split(' ');
  if (words.length <= maxLines) {
    return words.length === 0 ? [''] : [text];
  }

  const lines: string[] = [];
  const wordsPerLine = Math.ceil(words.length / maxLines);

  for (let i = 0; i < maxLines; i++) {
    const start = i * wordsPerLine;
    const end = start + wordsPerLine;
    const line = words.slice(start, end).join(' ');
    if (line) {
      lines.push(line);
    }
  }

  return lines.length > 0 ? lines : [text];
}

export const RadarChart = React.memo(
  <T extends KeyType = string>({
    data,
    values,
    graphSize = 200,
    scaleCount = 4,
    showAxis = true,
    showGrid = true,
    showLabels = true,
    showScaleLabels = false,
    showGridLines = true,
    showOuterGrid = true,
    showCenterDot = false,
    colorList = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#5856D6'],
    borderColor = '#CCCCCC',
    textColor = '#000000',
    gridColor,
    backgroundColor,
    fillOpacity = 0.25,
    strokeWidth = 5,
    gridStrokeWidth = 2,
    axisStrokeWidth = 2,
    gridOpacity = 0.7,
    axisOpacity = 1,
    gridDashArray = [4, 4],
    axisDashArray,
    labelFontSize = 16,
    labelFontFamily,
    labelFontWeight = '500',
    labelDistance = 1.25,
    labelLineHeight = 40,
    labelMaxLines = 2,
    labelWrap = true,
    hideLabelsForEmptyValues = false,
    showValueLabels = false,
    valueLabelFontSize = 12,
    valueLabelColor,
    valueLabelFontFamily,
    valueLabelFontWeight = '600',
    valueLabelFormat,
    valueLabelOffset = 0.05,
    hideValueLabelsForZero = false,
    showValueLabelsOnlyForMax = false,
    scaleLabelFontSize = 10,
    scaleLabelColor,
    scaleLabelFormat,
    centerDotColor = '#000000',
    centerDotRadius = 3,
    containerStyle,
    viewBoxPadding = 0.05,
    centerOffset,
    labelRotation = 0,
    onDataPointPress,
  }: RadarChartProps<T>) => {
    const styles = useMemo(() => createStyles(containerStyle), [containerStyle]);

    const boxSize = graphSize * 3;
    const centerPos = boxSize / 2;
    const centerX = centerPos + (centerOffset?.x || 0);
    const centerY = centerPos + (centerOffset?.y || 0);

    // Extract keys from data
    const keys = useMemo(() => {
      const keySet = new Set<T>();
      for (const datum of data) {
        for (const key of Object.keys(datum)) {
          keySet.add(key as T);
        }
      }
      return Array.from(keySet);
    }, [data]);

    // Calculate column angles
    const columns = useMemo(
      () =>
        keys.map((key, i, arr) => ({
          key,
          angle: (Math.PI * 2 * i) / arr.length,
        })),
      [keys],
    );

    // Generate grid circles
    const gridGroups = useMemo(() => {
      if (!showGrid) return [];
      return Array.from({ length: scaleCount + 1 }, (_, i) => {
        const scale = scaleCount - i;
        // Skip outermost grid if showOuterGrid is false
        if (!showOuterGrid && scale === scaleCount) return null;
        
        const scaleValue = scale / scaleCount;
        const scaleLabelText = scaleLabelFormat
          ? scaleLabelFormat(scaleValue, 1)
          : (scaleValue * 100).toFixed(0) + '%';
        
        return (
          <G key={`group-circle-${scale}`}>
            <Path
              key={`shape-${scale}`}
              d={initPath(
                columns.map(column => {
                  return [
                    posX(column.angle, scaleValue, graphSize),
                    posY(column.angle, scaleValue, graphSize),
                  ];
                }),
              )}
              stroke={gridColor || borderColor}
              fill={backgroundColor || 'transparent'}
              opacity={gridOpacity}
              strokeWidth={gridStrokeWidth}
              strokeDasharray={gridDashArray}
            />
            {/* Scale labels on grid circles */}
            {showScaleLabels && scale > 0 && (
              <Text
                key={`scale-label-${scale}`}
                x={posX(0, scaleValue, graphSize)}
                y={posY(0, scaleValue, graphSize)}
                fill={scaleLabelColor || textColor}
                fontSize={scaleLabelFontSize}
                textAnchor="middle"
                alignmentBaseline="middle"
                opacity={gridOpacity}
              >
                {scaleLabelText}
              </Text>
            )}
          </G>
        );
      }).filter(Boolean);
    }, [
      showGrid,
      showOuterGrid,
      showScaleLabels,
      scaleCount,
      columns,
      graphSize,
      gridColor,
      borderColor,
      backgroundColor,
      gridOpacity,
      gridStrokeWidth,
      gridDashArray,
      scaleLabelFontSize,
      scaleLabelColor,
      scaleLabelFormat,
      textColor,
    ]);

    // Generate data paths
    const dataGroups = useMemo(() => {
      return (
        <G key="data-groups">
          {data.map((datum, index) => {
            const colorCode = colorList[index % colorList.length];
            return (
              <Path
                key={`data-shape-${index}`}
                d={initPath(
                  columns.map(column => {
                    const value = datum[column.key] ?? 0;
                    return [
                      posX(column.angle, value, graphSize),
                      posY(column.angle, value, graphSize),
                    ];
                  }),
                )}
                strokeDasharray="0,0"
                stroke={colorCode}
                strokeWidth={strokeWidth}
                fill={colorCode}
                fillOpacity={fillOpacity}
                onPress={
                  onDataPointPress
                    ? () => {
                        // Find the first non-zero value for this data series
                        const firstKey = columns[0]?.key;
                        if (firstKey !== undefined) {
                          onDataPointPress(firstKey, datum[firstKey] ?? 0, index);
                        }
                      }
                    : undefined
                }
              />
            );
          })}
        </G>
      );
    }, [
      data,
      columns,
      graphSize,
      colorList,
      strokeWidth,
      fillOpacity,
      onDataPointPress,
    ]);

    // Generate value labels (numeric values at data points)
    const valueLabelGroups = useMemo(() => {
      if (!showValueLabels) return null;
      
      // Calculate max values for each series if needed
      const maxValuesPerSeries = showValueLabelsOnlyForMax
        ? data.map(datum => {
            return Math.max(...columns.map(col => datum[col.key] ?? 0));
          })
        : null;
      
      return (
        <G key="value-label-groups">
          {data.map((datum, dataIndex) => {
            const colorCode = colorList[dataIndex % colorList.length];
            const maxValue = maxValuesPerSeries?.[dataIndex] ?? null;
            
            return columns.map((column, colIndex) => {
              const value = datum[column.key] ?? 0;
              
              // Skip if hideValueLabelsForZero and value is zero
              if (hideValueLabelsForZero && value === 0) return null;
              
              // Skip if showValueLabelsOnlyForMax and this is not the max value
              if (showValueLabelsOnlyForMax && maxValue !== null && value !== maxValue) {
                return null;
              }
              
              const formattedValue = valueLabelFormat
                ? valueLabelFormat(value)
                : (value * 100).toFixed(0) + '%';
              
              // Position the label slightly outside the data point
              const labelDistance = value + valueLabelOffset;
              const x = posX(column.angle, labelDistance, graphSize);
              const y = posY(column.angle, labelDistance, graphSize);
              
              return (
                <Text
                  key={`value-label-${dataIndex}-${colIndex}`}
                  x={x}
                  y={y}
                  fill={valueLabelColor || colorCode}
                  fontFamily={valueLabelFontFamily}
                  fontSize={valueLabelFontSize}
                  fontWeight={valueLabelFontWeight}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                >
                  {formattedValue}
                </Text>
              );
            });
          })}
        </G>
      );
    }, [
      showValueLabels,
      hideValueLabelsForZero,
      showValueLabelsOnlyForMax,
      data,
      columns,
      graphSize,
      colorList,
      valueLabelFontSize,
      valueLabelColor,
      valueLabelFontFamily,
      valueLabelFontWeight,
      valueLabelFormat,
      valueLabelOffset,
    ]);

    // Generate labels
    const labelGroups = useMemo(() => {
      if (!showLabels) return null;
      return (
        <G key="label-groups">
          {columns.map(column => {
            // Check if we should hide label for empty values
            if (hideLabelsForEmptyValues) {
              const hasNonZeroValue = data.some(datum => (datum[column.key] ?? 0) > 0);
              if (!hasNonZeroValue) return null;
            }
            
            const text = values[column.key] || String(column.key);
            const lines = labelWrap ? wrapText(text, labelMaxLines) : [text];

            const labelX = posX(column.angle, labelDistance, graphSize);
            const labelY = posY(column.angle, labelDistance, graphSize);

            return (
              <Text
                key={`label-of-${String(column.key)}`}
                fill={textColor}
                fontFamily={labelFontFamily}
                fontSize={labelFontSize}
                fontWeight={labelFontWeight}
                textAnchor="middle"
                alignmentBaseline="middle"
                transform={
                  labelRotation !== 0
                    ? `rotate(${labelRotation} ${labelX} ${labelY})`
                    : undefined
                }
              >
                {lines.map((line, index) => (
                  <TSpan
                    key={index}
                    x={labelX}
                    y={labelY}
                    dy={index === 0 ? 0 : labelLineHeight * index}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                  >
                    {line}
                  </TSpan>
                ))}
              </Text>
            );
          })}
        </G>
      );
    }, [
      showLabels,
      hideLabelsForEmptyValues,
      columns,
      values,
      data,
      graphSize,
      labelDistance,
      textColor,
      labelFontSize,
      labelFontFamily,
      labelFontWeight,
      labelLineHeight,
      labelMaxLines,
      labelWrap,
      labelRotation,
    ]);

    // Generate axes
    const axisGroups = useMemo(() => {
      if (!showAxis || !showGridLines) return null;
      return (
        <G key="axis-groups">
          {columns.map((column, index) => {
            return (
              <Polyline
                key={`poly-axis-${index}`}
                points={[
                  [0, 0],
                  [
                    posX(column.angle, 1, graphSize),
                    posY(column.angle, 1, graphSize),
                  ],
                ]
                  .map(
                    point =>
                      (point[0]?.toFixed(4) ?? '') +
                      ',' +
                      (point[1]?.toFixed(4) ?? ''),
                  )
                  .join(' ')}
                stroke={borderColor}
                opacity={axisOpacity}
                strokeWidth={axisStrokeWidth}
                strokeDasharray={axisDashArray}
              />
            );
          })}
        </G>
      );
    }, [
      showAxis,
      showGridLines,
      columns,
      graphSize,
      borderColor,
      axisOpacity,
      axisStrokeWidth,
      axisDashArray,
    ]);

    // Generate center dot
    const centerDot = useMemo(() => {
      if (!showCenterDot) return null;
      return (
        <Circle
          key="center-dot"
          cx={0}
          cy={0}
          r={centerDotRadius}
          fill={centerDotColor}
        />
      );
    }, [showCenterDot, centerDotColor, centerDotRadius]);

    const viewBoxSize = boxSize * (1 + viewBoxPadding);

    return (
      <View style={styles.container}>
        <Svg
          width={graphSize}
          height={graphSize}
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        >
          <G transform={`translate(${centerX},${centerY})`}>
            {gridGroups}
            {axisGroups}
            {dataGroups}
            {centerDot}
            {valueLabelGroups}
            {labelGroups}
          </G>
        </Svg>
      </View>
    );
  },
) as <T extends KeyType = string>(
  props: RadarChartProps<T>,
) => React.ReactElement;

(RadarChart as any).displayName = 'RadarChart';

export default RadarChart;
