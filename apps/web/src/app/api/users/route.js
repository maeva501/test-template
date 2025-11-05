import sql from "@/app/api/utils/sql";

// Get all users with optional filtering
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userType = searchParams.get("type");
    const skills = searchParams.get("skills");
    const location = searchParams.get("location");
    const limit = parseInt(searchParams.get("limit")) || 50;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query = "SELECT * FROM users WHERE 1=1";
    const params = [];
    let paramCount = 0;

    if (userType) {
      paramCount++;
      query += ` AND user_type = $${paramCount}`;
      params.push(userType);
    }

    if (skills) {
      paramCount++;
      query += ` AND skills && $${paramCount}`;
      params.push(skills.split(","));
    }

    if (location) {
      paramCount++;
      query += ` AND LOWER(location) LIKE LOWER($${paramCount})`;
      params.push(`%${location}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);

    const users = await sql(query, params);

    return Response.json({ users, count: users.length });
  } catch (error) {
    console.error("Error fetching users:", error);
    return Response.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

// Create a new user
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      email,
      name,
      bio,
      profile_image_url,
      user_type,
      skills = [],
      interests = [],
      experience_level,
      location,
      availability,
      preferences = {},
    } = body;

    if (!email || !name || !user_type) {
      return Response.json(
        { error: "Email, name, and user_type are required" },
        { status: 400 },
      );
    }

    const validUserTypes = [
      "mentor",
      "mentee",
      "tutor",
      "learner",
      "employer",
      "candidate",
      "project_member",
    ];
    if (!validUserTypes.includes(user_type)) {
      return Response.json({ error: "Invalid user type" }, { status: 400 });
    }

    const [user] = await sql`
      INSERT INTO users (
        email, name, bio, profile_image_url, user_type, 
        skills, interests, experience_level, location, 
        availability, preferences
      ) VALUES (
        ${email}, ${name}, ${bio}, ${profile_image_url}, ${user_type},
        ${skills}, ${interests}, ${experience_level}, ${location},
        ${availability}, ${JSON.stringify(preferences)}
      ) RETURNING *
    `;

    return Response.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    if (error.code === "23505") {
      // Unique constraint violation
      return Response.json({ error: "Email already exists" }, { status: 409 });
    }
    return Response.json({ error: "Failed to create user" }, { status: 500 });
  }
}
