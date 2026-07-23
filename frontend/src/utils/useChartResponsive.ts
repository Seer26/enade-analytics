import { useEffect, useState } from "react";

export interface ResponsiveConfig {
  width: number;
  isMobile: boolean; // < 640px
  isTablet: boolean; // >= 640px && < 1024px
  isDesktop: boolean; // >= 1024px
  yAxisWidthCategory: number; // Y-axis width for course names / long category labels
  yAxisWidthShort: number;    // Y-axis width for short labels (e.g., QE codes)
  yAxisWidthMunicipio: number; // Y-axis width for municipality names
  maxTickLength: number;      // max chars per line in Y-axis ticks
  maxTickLines: number;       // max lines in Y-axis ticks
  tickFontSize: number;       // tick font size
  showLabelList: boolean;     // whether to display LabelList text on bars
  labelListFontSize: number;  // LabelList font size
  chartMargin: { top: number; right: number; bottom: number; left: number };
  horizontalChartMargin: { top: number; right: number; bottom: number; left: number };
  legendFontSize: number;     // Legend font size
  legendIconSize: number;     // Legend icon size
}

export function useChartResponsive(): ResponsiveConfig {
  const [width, setWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      setWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;
  const isDesktop = width >= 1024;

  return {
    width,
    isMobile,
    isTablet,
    isDesktop,
    yAxisWidthCategory: isMobile ? 90 : isTablet ? 140 : 220,
    yAxisWidthShort: isMobile ? 35 : 45,
    yAxisWidthMunicipio: isMobile ? 85 : isTablet ? 130 : 180,
    maxTickLength: isMobile ? 14 : isTablet ? 24 : 40,
    maxTickLines: isMobile ? 2 : 3,
    tickFontSize: isMobile ? 9.5 : isTablet ? 10.5 : 11,
    showLabelList: !isMobile,
    labelListFontSize: isMobile ? 9 : 10,
    chartMargin: isMobile
      ? { top: 12, right: 12, bottom: 8, left: 4 }
      : { top: 20, right: 16, bottom: 12, left: 16 },
    horizontalChartMargin: isMobile
      ? { top: 8, right: 32, bottom: 4, left: 2 }
      : isTablet
      ? { top: 8, right: 40, bottom: 6, left: 12 }
      : { top: 8, right: 54, bottom: 8, left: 24 },
    legendFontSize: isMobile ? 10 : 11,
    legendIconSize: isMobile ? 6 : 8,
  };
}

/**
 * Helper to calculate appropriate height for vertical layout (horizontal bar) charts
 * so bars don't get overly crowded when there are many items.
 */
export function calculateHorizontalChartHeight(
  itemCount: number,
  isMobile: boolean,
  baseMinHeight = 220,
  rowHeight = 36
): number {
  if (itemCount <= 0) return baseMinHeight;
  const calculated = itemCount * (isMobile ? 34 : rowHeight) + (isMobile ? 50 : 60);
  return Math.max(baseMinHeight, calculated);
}
