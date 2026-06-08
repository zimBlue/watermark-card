export interface ExifData {
  make?: string;
  model?: string;
  focal_length?: string;
  focal_length_35mm?: string;
  aperture?: string;
  exposure_time?: string;
  iso?: string;
}

export type TextAlign = 'left' | 'center' | 'right';
export type LineMode = 'stack' | 'split';

export interface TextStyle {
  font?: string;
  titleSize?: number;
  detailSize?: number;
  titleColor?: string;
  detailColor?: string;
  titleWeight?: string;
  uppercase?: boolean;
  align?: TextAlign;
  lineMode?: LineMode;
  useLogo?: boolean;
}

export interface CardOptions {
  width?: number;
  backgroundColor?: string;
  borderRadius?: number;
  textStyle?: TextStyle;
}
