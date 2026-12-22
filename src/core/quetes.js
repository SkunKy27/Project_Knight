export function incrementQuestProgress(quests, type, amount = 1, onComplete = () => {}) {
    quests.forEach(quest => {
        if (quest.type === type && !quest.terminee) {
            quest.progres = Math.min(quest.objectif, quest.progres + amount);
            if (quest.progres >= quest.objectif) {
                quest.terminee = true;
                onComplete(quest);
            }
        }
    });
}
