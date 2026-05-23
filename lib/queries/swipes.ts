// lib/queries/swipes.ts
import { supabase } from "@/lib/supabase/client";

export async function getSwipedIds(fromProfileId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("swipes")
    .select("to_profile_id")
    .eq("from_profile_id", fromProfileId);

  if (error) throw error;
  return data?.map((s) => s.to_profile_id) ?? [];
}

export async function insertSwipe(
  fromProfileId: string,
  toProfileId: string,
  direction: "RIGHT" | "LEFT",
) {
  return supabase.from("swipes").insert({
    from_profile_id: fromProfileId,
    to_profile_id: toProfileId,
    direction,
  });
}

export async function checkMutualMatch(
  profileA: string,
  profileB: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("swipes")
    .select("id")
    .eq("from_profile_id", profileB)
    .eq("to_profile_id", profileA)
    .eq("direction", "RIGHT")
    .single();
  return !!data;
}

export async function resetSwipes(fromProfileId: string) {
  await supabase
    .from("matches")
    .delete()
    .or(`profile1_id.eq.${fromProfileId},profile2_id.eq.${fromProfileId}`);

  return supabase.from("swipes").delete().eq("from_profile_id", fromProfileId);
}

export async function getPendingSwipes(profileId: string) {
  // Get all RIGHT swipes where to_profile_id is the user
  const { data: incomingSwipes, error: incomingError } = await supabase
    .from("swipes")
    .select("from_profile_id")
    .eq("to_profile_id", profileId)
    .eq("direction", "RIGHT");

  if (incomingError) return { data: null, error: incomingError };
  if (!incomingSwipes || incomingSwipes.length === 0) return { data: [], error: null };

  // Get all matches for the user to filter out already matched swipes
  const { data: matches, error: matchesError } = await supabase
    .from("matches")
    .select("profile1_id, profile2_id")
    .or(`profile1_id.eq.${profileId},profile2_id.eq.${profileId}`);

  if (matchesError) return { data: null, error: matchesError };

  // Also filter out any swipes where the current user has already swiped LEFT or RIGHT
  const { data: outgoingSwipes, error: outgoingError } = await supabase
    .from("swipes")
    .select("to_profile_id")
    .eq("from_profile_id", profileId);
    
  if (outgoingError) return { data: null, error: outgoingError };

  const matchedIds = new Set(matches.map((m) => m.profile1_id === profileId ? m.profile2_id : m.profile1_id));
  const swipedIds = new Set(outgoingSwipes.map((s) => s.to_profile_id));
  
  const pendingIds = incomingSwipes
    .map((s) => s.from_profile_id)
    .filter((id) => !matchedIds.has(id) && !swipedIds.has(id));

  if (pendingIds.length === 0) return { data: [], error: null };

  // Fetch profile details for pendingIds
  const { data: pendingProfiles, error: profilesError } = await supabase
    .from("profiles")
    .select(`
      id, full_name, track, skills, avatar_url, team_id,
      profile_contacts (whatsapp_number, linkedin_url)
    `)
    .in("id", pendingIds);

  return { data: pendingProfiles, error: profilesError };
}
