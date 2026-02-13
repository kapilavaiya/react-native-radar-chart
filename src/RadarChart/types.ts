import { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { NumberProp } from 'react-native-svg';

export type KeyType = string | number | symbol;

export type RadarChartDataType<T extends KeyType> = Record<T, number>;

export type RadarChartValuesDataType<T extends KeyType> = Record<T, string>;

export interface RadarChartProps<T extends KeyType = string> {
  // Required props
  data: RadarChartDataType<T>[];
  values: RadarChartValuesDataType<T>;
  
  // Size and scale
  graphSize?: number;
  scaleCount?: number;
  
  // Display options
  showAxis?: boolean;
  showGrid?: boolean;
  showLabels?: boolean;
  showScaleLabels?: boolean; // Show numeric scale labels on grid circles
  showGridLines?: boolean; // Show grid lines (separate from grid circles)
  showOuterGrid?: boolean; // Show outermost grid circle
  showCenterDot?: boolean; // Show center point dot
  
  // Colors
  colorList?: ColorValue[];
  borderColor?: ColorValue;
  textColor?: ColorValue;
  gridColor?: ColorValue;
  backgroundColor?: ColorValue;
  
  // Styling
  fillOpacity?: NumberProp;
  strokeWidth?: number;
  gridStrokeWidth?: number;
  axisStrokeWidth?: number;
  gridOpacity?: number;
  axisOpacity?: number;
  
  // Grid customization
  gridDashArray?: number[];
  axisDashArray?: number[];
  
  // Label customization
  labelFontSize?: number;
  labelFontFamily?: string;
  labelFontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  labelDistance?: number;
  labelLineHeight?: number;
  labelMaxLines?: number;
  hideLabelsForEmptyValues?: boolean; // Hide labels for data points with zero values
  
  // Value labels (showing numeric values at data points)
  showValueLabels?: boolean;
  valueLabelFontSize?: number;
  valueLabelColor?: ColorValue;
  valueLabelFontFamily?: string;
  valueLabelFontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  valueLabelFormat?: (value: number) => string;
  valueLabelOffset?: number;
  hideValueLabelsForZero?: boolean; // Hide value labels for zero values
  showValueLabelsOnlyForMax?: boolean; // Show value labels only for the maximum value in each series
  
  // Container styling
  containerStyle?: StyleProp<ViewStyle>;
  
  // Callbacks
  onDataPointPress?: (key: T, value: number, index: number) => void;
  
  // Scale labels (numeric values on grid circles)
  scaleLabelFontSize?: number;
  scaleLabelColor?: ColorValue;
  scaleLabelFormat?: (value: number, maxValue: number) => string;
  
  // Center dot styling
  centerDotColor?: ColorValue;
  centerDotRadius?: number;
  
  // Advanced
  viewBoxPadding?: number;
  centerOffset?: { x?: number; y?: number };
  labelWrap?: boolean;
  labelRotation?: number;
}
