-- Fabled Hub tables. Safe to run more than once: nothing is dropped or overwritten.
CREATE TABLE IF NOT EXISTS fh_products (
  id          VARCHAR(100) NOT NULL PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  category    VARCHAR(40)  NOT NULL,
  type        VARCHAR(40)  NULL,
  price       INT UNSIGNED NULL,
  old_price   INT UNSIGNED NULL,
  stock       INT UNSIGNED NULL COMMENT 'NULL = not tracked, 0 = out of stock',
  sizes       VARCHAR(255) NULL COMMENT 'Comma separated. NULL = default sizes, empty = no sizes',
  image       VARCHAR(255) NOT NULL,
  full_image  VARCHAR(255) NULL,
  photos      TEXT         NULL COMMENT 'Extra photos, one address per line. NULL = use full_image',
  video       VARCHAR(500) NULL COMMENT 'Link to a video hosted elsewhere',
  description TEXT         NULL,
  bestseller  TINYINT(1)   NOT NULL DEFAULT 0,
  hidden      TINYINT(1)   NOT NULL DEFAULT 0,
  position    INT          NOT NULL DEFAULT 0,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fh_images (
  id          CHAR(32)    NOT NULL PRIMARY KEY,
  mime        VARCHAR(40) NOT NULL,
  data        MEDIUMBLOB  NOT NULL,
  created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fh_orders (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  status         VARCHAR(20)  NOT NULL DEFAULT 'new',
  stock_taken    TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '1 once the items were subtracted from stock',
  customer_name  VARCHAR(100) NOT NULL,
  phone          VARCHAR(30)  NOT NULL,
  email          VARCHAR(150) NOT NULL,
  address        VARCHAR(300) NOT NULL,
  total          INT UNSIGNED NULL COMMENT 'Items only. NULL when an item has no price yet',
  delivery_fee   INT UNSIGNED NULL,
  paid           TINYINT(1)   NOT NULL DEFAULT 0,
  note           VARCHAR(1000) NOT NULL DEFAULT '' COMMENT 'Seen only in the admin',
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB AUTO_INCREMENT=1001 DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fh_order_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id    INT UNSIGNED NOT NULL,
  product_id  VARCHAR(100) NOT NULL,
  name        VARCHAR(150) NOT NULL,
  size        VARCHAR(20)  NOT NULL DEFAULT '',
  quantity    INT UNSIGNED NOT NULL,
  price       INT UNSIGNED NULL,
  image       VARCHAR(255) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES fh_orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fh_settings (
  name   VARCHAR(50)  NOT NULL PRIMARY KEY,
  value  VARCHAR(500) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
