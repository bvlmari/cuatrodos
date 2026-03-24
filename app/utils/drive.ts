/**
 * Converts a Google Drive shareable link to a direct-fetch URL.
 *
 * Input:  https://drive.google.com/file/d/{FILE_ID}/view?usp=drive_link
 * Output: https://drive.google.com/uc?export=view&id={FILE_ID}
 */
export function getDriveDirectUrl(driveUrl: string): string {
  const match = driveUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) {
    throw new Error(`Invalid Google Drive URL: ${driveUrl}`);
  }
  const fileId = match[1];
  return `https://drive.google.com/uc?export=view&id=${fileId}`;
}
