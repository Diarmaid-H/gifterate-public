const parseGiftIdeas = (text) => {
    const ideas = text.split(/\d+\.\s/).filter(item => item.trim() !== "");
    return ideas.map(idea => idea.trim());
}

export default parseGiftIdeas;