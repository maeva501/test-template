import sql from "@/app/api/utils/sql";

// Get a specific user by ID
export async function GET(request, { params }) {
  try {
    const { id } = params;

    const [user] = await sql`
      SELECT * FROM users WHERE id = ${parseInt(id)}
    `;

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({ user });
  } catch (error) {
    console.error("Error fetching user:", error);
    return Response.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

// Update a user
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();

    const allowedFields = [
      "name",
      "bio",
      "profile_image_url",
      "user_type",
      "skills",
      "interests",
      "experience_level",
      "location",
      "availability",
      "preferences",
    ];

    const updates = {};
    const setClauses = [];
    const values = [];
    let paramCount = 0;

    for (const [key, value] of Object.entries(body)) {
      if (allowedFields.includes(key) && value !== undefined) {
        paramCount++;
        setClauses.push(`${key} = $${paramCount}`);

        if (key === "preferences") {
          values.push(JSON.stringify(value));
        } else {
          values.push(value);
        }
        updates[key] = value;
      }
    }

    if (setClauses.length === 0) {
      return Response.json(
        { error: "No valid fields to update" },
        { status: 400 },
      );
    }

    // Add updated_at
    paramCount++;
    setClauses.push(`updated_at = $${paramCount}`);
    values.push(new Date().toISOString());

    // Add ID for WHERE clause
    paramCount++;
    values.push(parseInt(id));

    const query = `
      UPDATE users 
      SET ${setClauses.join(", ")} 
      WHERE id = $${paramCount} 
      RETURNING *
    `;

    const [user] = await sql(query, values);

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({ user });
  } catch (error) {
    console.error("Error updating user:", error);
    return Response.json({ error: "Failed to update user" }, { status: 500 });
  }
}

// Delete a user
export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    const [user] = await sql`
      DELETE FROM users WHERE id = ${parseInt(id)} RETURNING *
    `;

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    return Response.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
