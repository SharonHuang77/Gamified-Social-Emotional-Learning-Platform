// src/components/DialogueGame/suzyQuestions.ts
import type { DialogueSpec } from "./types";

export const suzySpec: DialogueSpec = {
  character: "suzy",
  questions: [
    {
      id: "q1",
      topic: "How You Feel Today",
      line:
        "Hi, I’m Suzy! Before we start, I’d love to know, how is your day going today?",
      subtitle: "There’s no right or wrong answer. Just pick what feels true for you.",
      options: [
        {
          id: "q1_a",
          text: "I’m feeling good or happy today!",
          level: "healthy",
        },
        {
          id: "q1_b",
          text: "I’m feeling okay, just a regular day.",
          level: "moderate",
        },
        {
          id: "q1_c",
          text: "I’m not feeling very happy today.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q2",
      topic: "How We Speak",
      line:
        "Hey, sometimes I get upset too. When you’re mad or frustrated with someone you care about, how do you think you should talk to them?",
      subtitle: "Think about using a calm voice and kind words.",
      options: [
        {
          id: "q2_a",
          text: "Use a calm voice, explain your feelings, and listen to the other person.",
          level: "healthy",
        },
        {
          id: "q2_b",
          text: "Speak sharply or roll your eyes, but don’t use rude words.",
          level: "moderate",
        },
        {
          id: "q2_c",
          text: "Yell, swear, or call them names like “stupid” or “ugly”.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q3",
      topic: "Body Boundaries & Consent",
      line:
        "Sometimes I want to hug my friends, but I always wonder if they’re okay with it. If you wanted to hug or hold hands with someone, but weren’t sure they wanted to...",
      subtitle: "Everyone is the boss of their own body.",
      options: [
        {
          id: "q3_a",
          text: "Ask first or notice their body language. If they say no or look unsure, respect it.",
          level: "healthy",
        },
        {
          id: "q3_b",
          text: "Give a quick hug without asking because you think they won’t mind.",
          level: "moderate",
        },
        {
          id: "q3_c",
          text: "Keep trying to hug or hold them even when they say stop.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q4",
      topic: "Stopping When Asked",
      line:
        "One time my friends and I were play-fighting, and someone said, “Stop, that hurts.” What's the right thing to do when that happens?",
      subtitle: "Stopping when someone says stop keeps everyone safe.",
      options: [
        {
          id: "q4_a",
          text: "Stop right away and check if they are okay.",
          level: "healthy",
        },
        {
          id: "q4_b",
          text: "Slow down but still poke or nudge them a little.",
          level: "moderate",
        },
        {
          id: "q4_c",
          text: "Keep hitting, grabbing, or pushing even after they say stop.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q5",
      topic: "No Hurting",
      line:
        "I know someone who was hurt by a person who said they cared about them. What do you think someone should do?",
      subtitle: "Hurting others is never okay. Everyone deserves safety.",
      options: [
        {
          id: "q5_a",
          text:
            "That’s not okay. They should talk to a Star Person — a trusted adult like a parent, teacher, or counsellor.",
          level: "healthy",
        },
        {
          id: "q5_b",
          text: "It only happens sometimes, so maybe it’s not a big problem.",
          level: "moderate",
        },
        {
          id: "q5_c",
          text: "It’s normal. If someone is mad, they can hit or grab.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q6",
      topic: "Online Respect & Safety",
      line:
        "The other day in a group chat, people started sharing mean messages and private pictures of someone we know. What would you do?",
      subtitle:
        "Online actions can help or hurt real people.",
      options: [
        {
          id: "q6_a",
          text:
            "Don’t share it, say it’s not okay, and tell a Star Person or another trusted adult.",
          level: "healthy",
        },
        {
          id: "q6_b",
          text: "Stay quiet. You don’t join in, but you keep watching.",
          level: "moderate",
        },
        {
          id: "q6_c",
          text: "Share it, laugh, or add more mean comments.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q7",
      topic: "Getting Help & Star People",
      line:
        "Someone once told me a secret about yelling and hitting, and I didn’t know what to do. What would you do?",
      subtitle:
        "Some secrets are not safe to keep. You can always tell a Star Person.",
      options: [
        {
          id: "q7_a",
          text:
            "Tell a Star Person or trusted adult, even if someone asked you not to.",
          level: "healthy",
        },
        {
          id: "q7_b",
          text: "Wait to see if it happens again and try to handle it alone.",
          level: "moderate",
        },
        {
          id: "q7_c",
          text: "Promise to never tell anyone, even if someone is getting hurt.",
          level: "unhealthy",
        },
      ],
    },

    {
      id: "q8",
      topic: "Respecting Differences",
      line:
        "A classmate once told me something personal about who they are, and some people reacted strongly. What would you do?",
      subtitle: "Everyone deserves respect and kindness, no matter who they are.",
      options: [
        {
          id: "q8_a",
          text:
            "Treat them with kindness, use their name and pronouns, and include them like anyone else.",
          level: "healthy",
        },
        {
          id: "q8_b",
          text:
            "Say nothing and just avoid talking to them about it.",
          level: "moderate",
        },
        {
          id: "q8_c",
          text:
            "Make fun of them, spread rumours, or share what they said as gossip.",
          level: "unhealthy",
        },
      ],
    },
  ],
};
