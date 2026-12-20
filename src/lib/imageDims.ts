import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

const cache = new Map<string, { width: number; height: number } | null>();

/**
 * public 아래 이미지의 실제 크기 (빌드 시 서버에서만 호출).
 * <img>에 width/height를 넣어 로드 전에 자리를 확보한다.
 * 크기가 없으면 이미지가 늦게 로드될 때 아래 내용이 밀려
 * 목차 이동이 목표를 놓치거나 읽는 중에 글이 튄다.
 */
export function imageDims(publicSrc: string) {
  if (cache.has(publicSrc)) return cache.get(publicSrc)!;

  let dims: { width: number; height: number } | null = null;
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(publicSrc));
    if (existsSync(file)) {
      const { width, height, orientation } = imageSize(readFileSync(file));
      if (width && height) {
        // EXIF 회전(5~8)은 가로세로가 바뀐다
        dims = orientation && orientation >= 5 ? { width: height, height: width } : { width, height };
      }
    }
  } catch {
    dims = null;
  }
  cache.set(publicSrc, dims);
  return dims;
}
