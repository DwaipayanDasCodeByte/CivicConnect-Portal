import User from '../models/User.js';

export const awardPointsAndBadges = async (userId, pointsAwarded, reason, category = null) => {
  if (!userId) return null;
  try {
    const user = await User.findById(userId);
    if (!user) return null;

    // 1. Initialize points if undefined
    user.points = (user.points || 0) + pointsAwarded;
    user.pointsHistory.push({ points: pointsAwarded, reason });

    // 2. Badge checking logic
    const existingBadges = user.badges.map((b) => b.name);

    // Badge 1: First Responder (for reporting first issue)
    if (!existingBadges.includes('First Responder')) {
      user.badges.push({
        name: 'First Responder',
        description: 'Reported your very first civic issue! Thanks for making our city better.',
      });
    }

    // Badge 2: Civic Champion (points >= 100)
    if (!existingBadges.includes('Civic Champion') && user.points >= 100) {
      user.badges.push({
        name: 'Civic Champion',
        description: 'Accumulated over 100 civic points! A true pillar of the community.',
      });
    }

    // Badge 3: Eco Guardian (reported 3 or more Waste/Garbage issues)
    if (category && (category.toLowerCase() === 'garbage' || category.toLowerCase() === 'waste management' || category.toLowerCase() === 'waste') && !existingBadges.includes('Eco Guardian')) {
      // Count waste issues in pointsHistory
      const wasteReportsCount = user.pointsHistory.filter(
        (h) => h.reason.includes('Reported issue') && (h.reason.toLowerCase().includes('garbage') || h.reason.toLowerCase().includes('waste'))
      ).length;
      if (wasteReportsCount >= 3) {
        user.badges.push({
          name: 'Eco Guardian',
          description: 'Reported 3 or more waste management issues to keep our streets clean!',
        });
      }
    }

    // Badge 4: Road Inspector (reported 3 or more Road issues)
    if (category && (category.toLowerCase() === 'roads' || category.toLowerCase() === 'roads & infrastructure') && !existingBadges.includes('Road Inspector')) {
      const roadReportsCount = user.pointsHistory.filter(
        (h) => h.reason.includes('Reported issue') && (h.reason.toLowerCase().includes('road'))
      ).length;
      if (roadReportsCount >= 3) {
        user.badges.push({
          name: 'Road Inspector',
          description: 'Reported 3 or more road issues to improve civic infrastructure!',
        });
      }
    }

    await user.save();
    return user;
  } catch (error) {
    console.error('Error awarding points/badges:', error.message);
    return null;
  }
};
