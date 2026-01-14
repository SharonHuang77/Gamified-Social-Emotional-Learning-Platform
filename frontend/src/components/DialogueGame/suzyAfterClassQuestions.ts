import type { DialogueSpec } from "./types";

export const suzyAfterClassSpec: DialogueSpec = {
  character: "suzy",
  questions: [
    {
      id: "post_q1",
      topic: "How You Feel Today",
      line:
        "We talked a lot today about feelings, safety, and respect. After class, how do you feel about using what you learned in real life?",
      subtitle: "Think about whether you feel ready to try these ideas.",
      options: [
        { id: "post_q1_a", text: "I feel ready. I think I can use what we learned when things happen.", level: "healthy" },
        { id: "post_q1_b", text: "I remember some things, but I’m not sure when to use them.", level: "moderate" },
        { id: "post_q1_c", text: "I don’t think I will use any of this outside of class.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q2",
      topic: "How We Speak",
      line:
        "During class we practised talking about our feelings. After today, what would you do if you felt angry with a friend?",
      subtitle: "Think about using words and listening.",
      options: [
        { id: "post_q2_a", text: "I would use a calm voice, tell them how I feel, and listen to them.", level: "healthy" },
        { id: "post_q2_b", text: "I might say something sharp but not mean it.", level: "moderate" },
        { id: "post_q2_c", text: "I would shout or call them names.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q3",
      topic: "Body Boundaries & Consent",
      line:
        "We learned that everyone is the boss of their own body. After class, if you wanted to hug someone and weren’t sure, what would you do?",
      subtitle: "Showing respect keeps friends safe.",
      options: [
        { id: "post_q3_a", text: "I would ask first or pay attention to their body language.", level: "healthy" },
        { id: "post_q3_b", text: "I might hug quickly because I think they won’t mind.", level: "moderate" },
        { id: "post_q3_c", text: "I would hug them even if they said no.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q4",
      topic: "Stopping When Asked",
      line:
        "Today we talked about stopping when someone says stop. After class, what would you do if a friend asked you to stop during play?",
      subtitle: "Stopping shows you care about others' safety.",
      options: [
        { id: "post_q4_a", text: "I would stop right away and check they’re okay.", level: "healthy" },
        { id: "post_q4_b", text: "I would slow down but might tease a little.", level: "moderate" },
        { id: "post_q4_c", text: "I would keep going even if they asked me to stop.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q5",
      topic: "No Hurting",
      line:
        "We practised who to tell if someone is hurting you or someone else. After the lesson, what would you do if you knew someone was getting hurt?",
      subtitle: "Some secrets are not safe to keep.",
      options: [
        { id: "post_q5_a", text: "I would tell a trusted adult (a Star Person).", level: "healthy" },
        { id: "post_q5_b", text: "I might wait to see if it happens again.", level: "moderate" },
        { id: "post_q5_c", text: "I would promise not to tell anyone.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q6",
      topic: "Online Respect & Safety",
      line:
        "We talked about online respect and sharing. After today, what would you do if someone shared a mean picture of a classmate?",
      subtitle: "Online actions affect real people.",
      options: [
        { id: "post_q6_a", text: "I would not share it, and I would tell a trusted adult.", level: "healthy" },
        { id: "post_q6_b", text: "I would ignore it and not join in.", level: "moderate" },
        { id: "post_q6_c", text: "I would laugh and share it with others.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q7",
      topic: "Getting Help & Star People",
      line:
        "We learned that everyone deserves kindness. After class, if someone shares something personal, how would you respond?",
      subtitle: "Including others makes everyone safer.",
      options: [
        { id: "post_q7_a", text: "I would be kind and use their correct name/pronouns.", level: "healthy" },
        { id: "post_q7_b", text: "I would stay quiet and avoid them.", level: "moderate" },
        { id: "post_q7_c", text: "I would make fun of them or spread rumours.", level: "unhealthy" },
      ],
    },

    {
      id: "post_q8",
      topic: "Respecting Differences",
      line:
        "After today’s lesson, how likely are you to use what you learned in real situations?",
      subtitle: "Think about what you might do next time.",
      options: [
        { id: "post_q8_a", text: "I will try to use these ideas when I need to.", level: "healthy" },
        { id: "post_q8_b", text: "I might remember some things but I’m not sure.", level: "moderate" },
        { id: "post_q8_c", text: "I don’t think I will use them.", level: "unhealthy" },
      ],
    },
  ],
};