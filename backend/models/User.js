// models/User.js
export default (sequelize, DataTypes) => {
    const User = sequelize.define(
      "User",
      {
        user_id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        user_email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: {
            isEmail: true,
          },
        },
        user_temp_email: {
          type: DataTypes.STRING,
          allowNull: true,
          validate: {
            isEmail: true,
          },
        },
        user_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        user_password_hash: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        user_is_verified: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
        user_verification_token: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        user_created_at: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        user_password_reset_token: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        user_password_reset_expires: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        user_reset_request_count: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
        },
        user_reset_request_time: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        user_is_google_user: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        user_is_admin: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
        },
      },
      {
        tableName: "users",
        timestamps: false,
        underscored: true,
      }
    );
  
    return User;
};
