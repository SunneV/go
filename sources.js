// Where a link was posted. /y/fly opens the same page as /fly and is counted for YouTube:
// event `y-fly` for the link and `y-all` for everything opened from there.
export const sources = {
  x: {name: 'X', utm: 'x'},
  y: {name: 'YouTube', utm: 'youtube'},
  t: {name: 'TikTok', utm: 'tiktok'}
}
