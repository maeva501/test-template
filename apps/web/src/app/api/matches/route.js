import sql from "@/app/api/utils/sql";

// Get matches for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit")) || 20;
    const offset = parseInt(searchParams.get("offset")) || 0;

    if (!userId) {
      return Response.json({ error: "userId is required" }, { status: 400 });
    }

    let query = `
      SELECT 
        m.*,
        CASE 
          WHEN m.user1_id = $1 THEN u2.name
          ELSE u1.name
        END as matched_user_name,
        CASE 
          WHEN m.user1_id = $1 THEN u2.bio
          ELSE u1.bio
        END as matched_user_bio,
        CASE 
          WHEN m.user1_id = $1 THEN u2.profile_image_url
          ELSE u1.profile_image_url
        END as matched_user_image,
        CASE 
          WHEN m.user1_id = $1 THEN u2.user_type
          ELSE u1.user_type
        END as matched_user_type,
        CASE 
          WHEN m.user1_id = $1 THEN u2.skills
          ELSE u1.skills
        END as matched_user_skills,
        CASE 
          WHEN m.user1_id = $1 THEN u2.interests
          ELSE u1.interests
        END as matched_user_interests,
        CASE 
          WHEN m.user1_id = $1 THEN u2.location
          ELSE u1.location
        END as matched_user_location,
        CASE 
          WHEN m.user1_id = $1 THEN u2.id
          ELSE u1.id
        END as matched_user_id
      FROM matches m
      JOIN users u1 ON m.user1_id = u1.id
      JOIN users u2 ON m.user2_id = u2.id
      WHERE (m.user1_id = $1 OR m.user2_id = $1)
    `;

    const params = [parseInt(userId)];
    let paramCount = 1;

    if (status) {
      paramCount++;
      query += ` AND m.status = $${paramCount}`;
      params.push(status);
    }

    query += ` ORDER BY m.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);

    const matches = await sql(query, params);

    return Response.json({ matches, count: matches.length });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return Response.json({ error: "Failed to fetch matches" }, { status: 500 });
  }
}

// Update match status
export async function PUT(request) {
  try {
    const body = await request.json();
    const { matchId, status, userId } = body;

    if (!matchId || !status || !userId) {
      return Response.json(
        { error: "matchId, status, and userId are required" },
        { status: 400 },
      );
    }

    const validStatuses = [
      "pending",
      "accepted",
      "declined",
      "active",
      "completed",
    ];
    if (!validStatuses.includes(status)) {
      return Response.json({ error: "Invalid status" }, { status: 400 });
    }

    // Verify the user is part of this match
    const [match] = await sql`
      SELECT * FROM matches 
      WHERE id = ${parseInt(matchId)} 
      AND (user1_id = ${parseInt(userId)} OR user2_id = ${parseInt(userId)})
    `;

    if (!match) {
      return Response.json(
        { error: "Match not found or access denied" },
        { status: 404 },
      );
    }

    // Update the match status
    const [updatedMatch] = await sql`
      UPDATE matches 
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${parseInt(matchId)}
      RETURNING *
    `;

    return Response.json({ match: updatedMatch });
  } catch (error) {
    console.error("Error updating match:", error);
    return Response.json({ error: "Failed to update match" }, { status: 500 });
  }
}
