// This file was to be used in case I wanted to generate embedding for each gift idea using more context
// I decided against using it because including Gift in the embedding skewed the results.
// The embeddings generated in the live app use just the gift idea text returned from OpenAI.

// const buildGiftIdeaEmbeddingInput = ({ idea, age, gender, relationship }) => {
//     const relationshipMap = {
//         "Male Parent": "Dad",
//         "Female Parent": "Mom",
//         "Male Child": "Son",
//         "Female Child": "Daughter",
//         "Male Sibling": "Brother",
//         "Female Sibling": "Sister"
//       };

//     const combinedKey = `${gender} ${relationship}`;
//     const specificRelationship = relationshipMap[combinedKey] || relationship;

//     const needsGender = !["Dad", "Mom", "Brother", "Sister", "Son", "Daughter"].includes(specificRelationship);
//     const genderSuffix = needsGender && gender ? `(${gender})` : "";

//     const ageText = age ? `${age}-year-old ` : "";

//     return `Gift idea for my ${ageText}${specificRelationship}${genderSuffix}: ${idea}`;
// };

// export default buildGiftIdeaEmbeddingInput;