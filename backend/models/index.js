const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Image = require('./Image');
// ProductionLine modeli
const ProductionLine = sequelize.define('ProductionLine', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    product_type: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    start_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    end_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    target_quantity: {
        type: DataTypes.INTEGER,
        allowNull: true
    }, 
    result_quantity: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    lot_number: {
        type: DataTypes.STRING(11),
        allowNull: true
    },
    is_completed:{
        type: DataTypes.BOOLEAN,
        allowNull: true
    },
    image_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'image_id',
        references: {
          model: Image, // ✅ model nesnesi
          key: 'id'
        }
      }
}, {
    tableName: 'production_line'
});

// Employee modeli
const Employee = sequelize.define('Employee', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    surname: {
        type: DataTypes.STRING(100),
        allowNull: true
    }
}, {
    tableName: 'employee'
});

// ToDict fonksiyonları
Employee.prototype.toDict = function() {
    return {
        id: this.id,
        name: this.name,
        surname: this.surname
    };
};



const Machine = sequelize.define('Machine', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    qr_code: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: true,
      field: 'qr_code'
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at'
    }
  }, {
    tableName: 'machines',
  });
  
  const MaintenanceImage = sequelize.define('MaintenanceImage', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    request_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'maintenance_requests', // veya MaintenanceRequest modeli
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    image_path: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    image_data: {
      type: DataTypes.BLOB('long'), // bytea karşılığı
      allowNull: true
    },
    uploaded_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'maintenance_request_images',
  
  });
    
  
  const MaintenanceRequest = sequelize.define('MaintenanceRequest', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    machine_id: {
      type: DataTypes.INTEGER,
      references: {
        model: Machine,
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    reported_by: {
      type: DataTypes.STRING(40),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'open'
    },
    request_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    completed_date: {
      type: DataTypes.DATE,
      allowNull: true
    }, 
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    severity: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    completion_checked: {
      type: DataTypes.BOOLEAN,
      allowNull: true
    }
  }, {
    tableName: 'maintenance_requests',
  
  });
  
  // İlişkilendirmeler
  Machine.hasMany(MaintenanceRequest, { foreignKey: 'machine_id' });
  MaintenanceRequest.belongsTo(Machine, { foreignKey: 'machine_id' });
 
  MaintenanceRequest.hasMany(MaintenanceImage, { foreignKey: 'request_id', as: 'images' });
  MaintenanceImage.belongsTo(MaintenanceRequest, { foreignKey: 'request_id' });
  
    
// ProductionLog modeli
const ProductionLog = sequelize.define('ProductionLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    line_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: ProductionLine,
            key: 'id'
        }
    },
    employee_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Employee,
            key: 'id'
        }
    },
    quantity_produced: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'production_log',
    timestamps: true,
    underscored: true
});
ProductionLine.belongsToMany(Employee, {
    through: 'production_line_employee',
    foreignKey: 'line_id',
    otherKey: 'employee_id',
    timestamps: false, // Eğer join tablosunda createdAt, updatedAt yoksa false yapın
  });
  
  Employee.belongsToMany(ProductionLine, {
    through: 'production_line_employee',
    foreignKey: 'employee_id',
    otherKey: 'line_id',
    timestamps: false,
  });

ProductionLine.belongsTo(Image, { foreignKey: 'image_id' });
Image.hasMany(ProductionLine, { foreignKey: 'image_id' });



// ToDict fonksiyonları
ProductionLine.prototype.toDict = function() {
    return {
        id: this.id,
        name: this.name,
        product_type: this.product_type,
        start_time: this.start_time,
        end_time: this.end_time,
        target_quantity: this.target_quantity,
        result_quantity: this.result_quantity,
        created_at: this.created_at,
        updated_at: this.updated_at
    };
};

Employee.prototype.toDict = function() {
    return {
        id: this.id,
        name: this.name,
        surname: this.surname
       
    };
};

module.exports = {
    ProductionLine,
    Employee,
    ProductionLog,
    Image,
    Machine,
    MaintenanceRequest,
    MaintenanceImage
};