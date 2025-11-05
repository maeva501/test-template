import sql from "@/app/api/utils/sql";

// Generate AI-powered matches for a user
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, matchType, maxMatches = 5 } = body;

    if (!userId || !matchType) {
      return Response.json(
        { error: "userId and matchType are required" },
        { status: 400 },
      );
    }

    // Get the user requesting matches
    const [user] = await sql`
      SELECT * FROM users WHERE id = ${parseInt(userId)}
    `;

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Define complementary user types for matching
    const matchTypeMap = {
      mentor_mentee: user.user_type === "mentor" ? "mentee" : "mentor",
      tutor_learner: user.user_type === "tutor" ? "learner" : "tutor",
      employer_candidate:
        user.user_type === "employer" ? "candidate" : "employer",
      project_team: "project_member",
    };

    const targetUserType = matchTypeMap[matchType];
    if (!targetUserType) {
      return Response.json({ error: "Invalid match type" }, { status: 400 });
    }

    // Get potential matches (excluding already matched users)
    const potentialMatches = await sql`
      SELECT u.* FROM users u
      WHERE u.user_type = ${targetUserType}
      AND u.id != ${parseInt(userId)}
      AND NOT EXISTS (
        SELECT 1 FROM matches m 
        WHERE (m.user1_id = ${parseInt(userId)} AND m.user2_id = u.id)
        OR (m.user2_id = ${parseInt(userId)} AND m.user1_id = u.id)
      )
      LIMIT 20
    `;

    if (potentialMatches.length === 0) {
      return Response.json({
        matches: [],
        message: "No potential matches found",
      });
    }

    // Prepare AI prompt for matching
    const aiPrompt = `
You are an intelligent matching system. Analyze the following user profile and potential matches to create the best pairings.

User Profile:
- Name: ${user.name}
- Type: ${user.user_type}
- Skills: ${user.skills?.join(", ") || "None"}
- Interests: ${user.interests?.join(", ") || "None"}
- Experience Level: ${user.experience_level || "Not specified"}
- Location: ${user.location || "Not specified"}
- Availability: ${user.availability || "Not specified"}
- Bio: ${user.bio || "No bio provided"}

Potential Matches:
${potentialMatches
  .map(
    (match, index) => `
${index + 1}. ${match.name} (ID: ${match.id})
   - Type: ${match.user_type}
   - Skills: ${match.skills?.join(", ") || "None"}
   - Interests: ${match.interests?.join(", ") || "None"}
   - Experience Level: ${match.experience_level || "Not specified"}
   - Location: ${match.location || "Not specified"}
   - Availability: ${match.availability || "Not specified"}
   - Bio: ${match.bio || "No bio provided"}
`,
  )
  .join("")}

Please analyze and rank the top ${Math.min(maxMatches, potentialMatches.length)} matches based on:
1. Skill complementarity and overlap
2. Shared interests
3. Compatible experience levels
4. Geographic proximity
5. Schedule compatibility
6. Personality fit based on bio

For each recommended match, provide:
- The user ID
- A compatibility score (0.0 to 1.0)
- A detailed reasoning explaining why this is a good match

Return your analysis in the following JSON format.
`;

    // Call ChatGPT API for intelligent matching
    const aiResponse = await fetch("/integrations/chat-gpt/conversationgpt4", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content:
              "You are an expert matching algorithm that creates meaningful connections between people based on their profiles, skills, and preferences.",
          },
          {
            role: "user",
            content: aiPrompt,
          },
        ],
        json_schema: {
          name: "match_recommendations",
          schema: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    user_id: { type: "number" },
                    compatibility_score: { type: "number" },
                    reasoning: { type: "string" },
                  },
                  required: ["user_id", "compatibility_score", "reasoning"],
                  additionalProperties: false,
                },
              },
            },
            required: ["recommendations"],
            additionalProperties: false,
          },
        },
      }),
    });

    if (!aiResponse.ok) {
      throw new Error("AI matching service unavailable");
    }

    const aiResult = await aiResponse.json();
    const matchRecommendations = JSON.parse(
      aiResult.choices[0].message.content,
    );

    // Create match records in database
    const createdMatches = [];

    for (const recommendation of matchRecommendations.recommendations) {
      try {
        const [match] = await sql`
          INSERT INTO matches (
            user1_id, user2_id, match_type, compatibility_score, ai_reasoning, status
          ) VALUES (
            ${parseInt(userId)}, 
            ${recommendation.user_id}, 
            ${matchType}, 
            ${recommendation.compatibility_score}, 
            ${recommendation.reasoning}, 
            'pending'
          ) RETURNING *
        `;

        // Get the matched user details
        const [matchedUser] = await sql`
          SELECT * FROM users WHERE id = ${recommendation.user_id}
        `;

        createdMatches.push({
          ...match,
          matched_user: matchedUser,
        });
      } catch (error) {
        console.error("Error creating match:", error);
        // Continue with other matches even if one fails
      }
    }

    return Response.json({
      matches: createdMatches,
      message: `Generated ${createdMatches.length} potential matches`,
    });
  } catch (error) {
    console.error("Error generating matches:", error);
    return Response.json(
      { error: "Failed to generate matches" },
      { status: 500 },
    );
  }
}
