// models/Product.js

export default (sequelize, DataTypes) => {
    const Product = sequelize.define('Product', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      externalId: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      source: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false
      },
      subtitle: {
        type: DataTypes.STRING,
        allowNull: true
      },
      brand: {
        type: DataTypes.STRING,
        allowNull: true
      },
      gender: {
        type: DataTypes.STRING,
        allowNull: true
      },
      age: {
        type: DataTypes.STRING,
        allowNull: true
      },
      hasChildren: {
        type: DataTypes.BOOLEAN,
        allowNull: true
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      priceEur: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      priceUsd: {
        type: DataTypes.FLOAT,
        allowNull: true
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      link: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      affiliateLink: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      imageUrl: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      category: {
        type: DataTypes.STRING,
        allowNull: true
      },
      subcategory: {
        type: DataTypes.STRING,
        allowNull: true
      },
      location: {
        type: DataTypes.STRING,
        allowNull: true
      },
      tags: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        allowNull: true
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      embeddingInputText: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      embedding: {
        type: DataTypes.ARRAY(DataTypes.FLOAT),
        allowNull: true
      },
      embeddingEnriched: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      isOutdated: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
      },
      sellerAccountType: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      sellerRating: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      listedCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      lastCheckedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    }, {
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ['externalId', 'source']
        }
      ]
    });
  
    return Product;
};
