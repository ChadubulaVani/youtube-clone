import WatchSession from "../Models/WatchSession.js";
import User from "../models/User.js";
import { PLANS } from "../constants/plans.js";

export const startWatch = async (req, res) => {
  const userId = req.userId;
  const { videoId } = req.body;
  const user = await User.findById(userId);
  const allowedMinutes = PLANS[user.plan].minutes;

  if (allowedMinutes === Infinity) {
    // gold user - allow
  } else {
    const session = await WatchSession.findOne({ user: userId, videoId });
    const accumulated = session ? session.accumulatedMs : 0;
    if (accumulated >= allowedMinutes * 60 * 1000) {
      return res
        .status(403)
        .json({ error: "watch limit reached for this plan" });
    }
  }

  const now = new Date();
  const session = await WatchSession.findOneAndUpdate(
    { user: userId, videoId },
    { $set: { lastStartedAt: now, isActive: true } },
    { upsert: true, new: true }
  );

  return res.json({ ok: true, sessionId: session._id });
};

export const pauseWatch = async (req, res) => {
  const userId = req.userId;
  const { videoId } = req.body;
  const now = new Date();

  const session = await WatchSession.findOne({ user: userId, videoId });
  if (!session) return res.json({ ok: true });

  if (session.isActive && session.lastStartedAt) {
    const delta = now.getTime() - new Date(session.lastStartedAt).getTime();
    session.accumulatedMs = (session.accumulatedMs || 0) + delta;
    session.lastStartedAt = null;
    session.isActive = false;
    await session.save();
  }

  // Check if exceeded - you can notify
  const user = await User.findById(userId);
  const allowedMinutes = PLANS[user.plan].minutes;
  const exceeded =
    allowedMinutes !== Infinity &&
    session.accumulatedMs >= allowedMinutes * 60 * 1000;

  return res.json({ ok: true, accumulatedMs: session.accumulatedMs, exceeded });
};
