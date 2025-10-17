// // This file creates an input string for embeddings by extracting words from product fields and returning them as a keyword list.

// This file creates an input string for embeddings by extracting words from product fields and returning them as a keyword list.

const generateEmbeddingInput = ({
    title = '',
    description = '',
    tags = [], 
    gender = ''
}) => {
    const allWords = [];

    const addWords = (text) => {
        if(!text) return;
        const words = text
            .toLowerCase()
            .split(/\W+/) // Split on any non-word characters (space, dash, comma, etc...)
            .filter(Boolean) // Remove empty strings
        allWords.push(...words);
    };

    addWords(title);
    addWords(description);
    tags.forEach(tag => addWords(tag));
    addWords(gender);

    //De-duplicate using a Set
    const uniqueWords = [...new Set(allWords)];

    //const inputText = `${title}. Keywords: ${uniqueWords.join(", ")}.`;
    const inputText = `Product: ${title}. Description: ${description}. Gender: ${gender}. Keywords: ${uniqueWords.join(", ")}.`;


    return inputText;
};

export default generateEmbeddingInput;