/** A window size in CSS pixels. */
export interface Size {
  /** Named in the report, so a problem reads "phone: 320x568". */
  group: string;
  width: number;
  height: number;
}

function sizes(group: string, list: string): Size[] {
  return list.split(" ").map((text) => {
    const [width, height] = text.split("x").map(Number);
    return { group, width, height };
  });
}

export const DEVICES: Size[] = [
  ...sizes("phone", "320x568 344x882 360x640 360x800 375x667 390x844 393x852 402x874 412x915 430x932 440x956"),
  ...sizes("phone landscape", "568x320 667x375 844x390 932x430 956x440"),
  ...sizes("foldable", "673x841 884x1104 841x673 1104x884"),
  ...sizes("tablet", "744x1133 768x1024 820x1180 1024x1366"),
  ...sizes("tablet landscape", "1133x744 1024x768 1180x820 1366x1024"),
  ...sizes("screen", "1280x720 1366x768 1440x900 1920x1080 2560x1440 3440x1440 3840x2160"),
  // Browser zoom gives the page fewer CSS pixels: a 1280x720 laptop at 200% lays out as 640x360.
  ...sizes("screen at 200% zoom", "640x360 683x384 720x450 960x540"),
];

/** Every 40 px, and the last pixel before each breakpoint, to catch breaks between devices. */
export const SWEEP: Size[] = [...Array.from({ length: 41 }, (_, i) => 320 + i * 40), 639, 767, 1023, 1279].map((width) => ({
  group: "in between",
  width,
  height: 800,
}));

/** One of each kind, for the short run. */
export const SAMPLE: Size[] = DEVICES.filter(({ width, height }) =>
  ["320x568", "390x844", "667x375", "820x1180", "1024x768", "1366x768", "2560x1440"].includes(`${width}x${height}`)
);
