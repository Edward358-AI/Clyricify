import { requireAuthUser } from '../../utils/session';
import { db } from '../../database';
import { playlists, playlistSongs } from '../../database/schema';
import { eq, desc, and, inArray } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const user = await requireAuthUser(event);
  const { songId } = getQuery(event);

  const userPlaylists = await db.query.playlists.findMany({
    where: eq(playlists.userId, user.id),
    orderBy: [desc(playlists.createdAt)]
  });

  if (typeof songId === 'string' && songId.trim().length > 0 && userPlaylists.length > 0) {
    const existingRows = await db
      .select({ playlistId: playlistSongs.playlistId })
      .from(playlistSongs)
      .where(
        and(
          eq(playlistSongs.songId, songId.trim()),
          inArray(playlistSongs.playlistId, userPlaylists.map(p => p.id))
        )
      );

    const existingIds = new Set(existingRows.map(r => r.playlistId));
    return {
      playlists: userPlaylists.map(p => ({
        ...p,
        hasSong: existingIds.has(p.id)
      }))
    };
  }

  return { playlists: userPlaylists };
});
