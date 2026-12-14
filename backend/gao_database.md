<!-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->

# 数据库 SQL 记录（按执行顺序追加写入）

## 2026-12-03

本阶段项目初始化仅包含数据库连接测试接口，尚未建立业务数据表。

### 1. 创建项目数据库
```sql
CREATE DATABASE IF NOT EXISTS `gzk`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

执行结果：数据库 gzk 创建成功（MySQL 8.0.30）。

后续建表、改表或插入测试数据时，将按执行顺序在此追加完整 SQL。

## 2026-12-03（音乐平台业务表：4 张表 + 测试数据）

执行顺序：先建库，再按 歌单 → 歌曲 → 用户 → 收藏 的顺序建表并插入数据。
在新机器上可使用 MySQL 客户端直接执行下列完整脚本重建数据库（等价于 backend/sql/gao_init.sql）。
测试数据量：歌单 10 条、歌曲 42 条、用户 15 条（admin/admin123、gzk/123456、user01~user13/123456）、收藏 107 条。
密码字段保存格式为 salt:scrypt哈希，不存明文。

`sql
-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-- 网易云音乐平台（移动端）数据库初始化脚本：可在新机器上完整重建
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS gzk DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE gzk;

DROP TABLE IF EXISTS gao_like;
DROP TABLE IF EXISTS gao_song;
DROP TABLE IF EXISTS gao_user;
DROP TABLE IF EXISTS gao_playlist;

-- 表 1：歌单
CREATE TABLE gao_playlist (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  name VARCHAR(80) NOT NULL COMMENT '歌单名',
  cover VARCHAR(200) NOT NULL COMMENT '封面本地路径',
  description TEXT COMMENT '歌单描述',
  category VARCHAR(30) NOT NULL COMMENT '分类',
  play_count INT NOT NULL DEFAULT 0 COMMENT '播放量',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌单表';

-- 表 2：歌曲
CREATE TABLE gao_song (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键，详情页 URL 传参依据',
  title VARCHAR(100) NOT NULL COMMENT '歌名',
  artist VARCHAR(80) NOT NULL COMMENT '歌手',
  cover VARCHAR(200) NOT NULL COMMENT '封面本地路径',
  genre VARCHAR(30) NOT NULL COMMENT '流派',
  mood_tags VARCHAR(100) COMMENT '情绪标签',
  scene_tags VARCHAR(100) COMMENT '场景标签',
  language VARCHAR(20) COMMENT '语言',
  year INT COMMENT '发行年份',
  popularity INT NOT NULL DEFAULT 0 COMMENT '热度',
  lyric TEXT COMMENT '歌词',
  playlist_id INT UNSIGNED COMMENT '所属歌单',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_genre (genre),
  KEY idx_playlist (playlist_id),
  CONSTRAINT fk_song_playlist FOREIGN KEY (playlist_id) REFERENCES gao_playlist (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲表';

-- 表 3：用户
CREATE TABLE gao_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  username VARCHAR(30) NOT NULL COMMENT '登录名',
  password VARCHAR(200) NOT NULL COMMENT '加密存储（salt:scrypt哈希）',
  nickname VARCHAR(40) NOT NULL COMMENT '昵称',
  avatar VARCHAR(200) DEFAULT 'images/gao_avatar.svg' COMMENT '头像本地路径',
  role VARCHAR(10) NOT NULL DEFAULT 'user' COMMENT 'user/admin',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 表 4：收藏（用户与歌曲多对多）
CREATE TABLE gao_like (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  song_id INT UNSIGNED NOT NULL COMMENT '歌曲 id',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_song (user_id, song_id),
  KEY idx_song (song_id),
  CONSTRAINT fk_like_user FOREIGN KEY (user_id) REFERENCES gao_user (id) ON DELETE CASCADE,
  CONSTRAINT fk_like_song FOREIGN KEY (song_id) REFERENCES gao_song (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- 测试数据：歌单 10 条
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (1, '深夜写代码', 'images/gao_cover_night.svg', '凌晨两点的屏幕光，陪你把代码一行行写完。', '深夜', 128000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (2, '通勤快节奏', 'images/gao_cover_commute.svg', '地铁与耳机，是打工人最稳定的开场白。', '通勤', 96000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (3, '治愈系民谣', 'images/gao_cover_folk.svg', '木吉他和老故事，适合慢慢听。', '民谣', 152000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (4, '华语流行精选', 'images/gao_cover_pop.svg', '近期循环最多的华语流行单曲合集。', '流行', 210000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (5, '电子氛围空间', 'images/gao_cover_edm.svg', '脉冲、回响与失重感，一起掉进音色里。', '电子', 87000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (6, '说唱火力全开', 'images/gao_cover_rap.svg', '押韵就是武器，节拍就是心跳。', '说唱', 104000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (7, '国风古韵', 'images/gao_cover_guofeng.svg', '一壶酒、一柄剑，唱尽山河旧梦。', '古风', 118000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (8, '摇滚现场', 'images/gao_cover_rock.svg', '失真吉他一响，热血就不肯低头。', '摇滚', 79000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (9, '爵士小酒馆', 'images/gao_cover_jazz.svg', '钢琴、贝斯与微醺的夜。', '爵士', 63000);
INSERT INTO gao_playlist (id, name, cover, description, category, play_count) VALUES (10, '学习专注模式', 'images/gao_cover_study.svg', '低刺激背景音，让注意力停在书页上。', '学习', 91000);

-- 测试数据：歌曲 42 条
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (1, '晚风告白', '林晚星', 'images/gao_cover_pop.svg', '流行', '治愈,轻快', '通勤,回忆', '华语', 2021, 9820, '把疲惫折成纸船
让它顺着急流漂远
地铁穿过整座城市
人群里也有我的故事
（副歌）
《晚风告白》唱到第三遍
风把云层轻轻推开
阳光落在旧窗台
如果你也听见
就把这一刻留在心里', 4);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (2, '城市霓虹', '陈以南', 'images/gao_cover_pop.svg', '流行', '温柔,孤独', '深夜,独处', '华语', 2019, 8730, '你说话时风很轻
像云落在肩上
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《城市霓虹》唱到第三遍
我把这一刻收好
留给以后的夜晚
如果你也听见
就把这一刻留在心里', 1);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (3, '夏日信号', '苏见月', 'images/gao_cover_pop.svg', '流行', '轻快,热血', '旅行,运动', '华语', 2023, 9210, '脚步踩在阳光上
今天适合去远方
车窗外的风很自由
下一站还不知道名字
（副歌）
《夏日信号》唱到第三遍
口袋里装满好心情
哼着歌就到家了
如果你也听见
就把这一刻留在心里', 2);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (4, '未寄出的信', '何知遥', 'images/gao_cover_pop.svg', '流行', '伤感,温柔', '回忆,雨天', '华语', 2018, 7640, '路灯把影子拉得很长
雨点敲着空荡的窗
旧照片泛着暖色
那年夏天还很年轻
（副歌）
《未寄出的信》唱到第三遍
没说完的话留在昨天
连风都学会了轻声
如果你也听见
就把这一刻留在心里', 4);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (5, '心跳频率', '林晚星', 'images/gao_cover_pop.svg', '流行', '燃,轻快', '运动,通勤', '华语', 2022, 8850, '鼓点砸在心口上
把所有犹豫都烧光
汗水落在地面上
心跳比鼓点更响
（副歌）
《心跳频率》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 4);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (6, '逆光而行', '江屿', 'images/gao_cover_pop.svg', '流行', '热血,治愈', '学习,通勤', '华语', 2020, 8130, '脉搏跟着节拍加速
把天空都撞出裂缝
台灯下摊开一页纸
把想法慢慢写成字
（副歌）
《逆光而行》唱到第三遍
别问终点还有多远
此刻我们就是答案
如果你也听见
就把这一刻留在心里', 10);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (7, '夜色温柔', '苏见月', 'images/gao_cover_pop.svg', '流行', '温柔,舒缓', '深夜,独处', '华语', 2024, 6980, '你说话时风很轻
像云落在肩上
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《夜色温柔》唱到第三遍
我把这一刻收好
留给以后的夜晚
如果你也听见
就把这一刻留在心里', 4);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (8, '明天见', '何知遥', 'images/gao_cover_pop.svg', '流行', '治愈,轻快', '回忆,旅行', '华语', 2017, 5920, '把疲惫折成纸船
让它顺着急流漂远
旧照片泛着暖色
那年夏天还很年轻
（副歌）
《明天见》唱到第三遍
风把云层轻轻推开
阳光落在旧窗台
如果你也听见
就把这一刻留在心里', 4);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (9, '旧木吉他', '周野', 'images/gao_cover_folk.svg', '民谣', '舒缓,孤独', '深夜,独处', '华语', 2016, 7450, '时间在指尖慢下来
咖啡凉了也没关系
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《旧木吉他》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 1);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (10, '山间来信', '沈青禾', 'images/gao_cover_folk.svg', '民谣', '治愈,温柔', '旅行,学习', '华语', 2019, 8320, '把疲惫折成纸船
让它顺着急流漂远
车窗外的风很自由
下一站还不知道名字
（副歌）
《山间来信》唱到第三遍
风把云层轻轻推开
阳光落在旧窗台
如果你也听见
就把这一刻留在心里', 10);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (11, '小镇的雨', '周野', 'images/gao_cover_folk.svg', '民谣', '伤感,舒缓', '雨天,回忆', '华语', 2015, 6870, '路灯把影子拉得很长
雨点敲着空荡的窗
雨声替我说完
所有没说出口的话
（副歌）
《小镇的雨》唱到第三遍
没说完的话留在昨天
连风都学会了轻声
如果你也听见
就把这一刻留在心里', 3);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (12, '南方以南', '沈青禾', 'images/gao_cover_folk.svg', '民谣', '温柔,治愈', '旅行,通勤', '华语', 2021, 7690, '你说话时风很轻
像云落在肩上
车窗外的风很自由
下一站还不知道名字
（副歌）
《南方以南》唱到第三遍
我把这一刻收好
留给以后的夜晚
如果你也听见
就把这一刻留在心里', 3);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (13, '一路向北的火车', '顾南山', 'images/gao_cover_folk.svg', '民谣', '孤独,舒缓', '旅行,深夜', '华语', 2014, 6130, '房间里只剩钟摆声
城市睡了而我醒着
车窗外的风很自由
下一站还不知道名字
（副歌）
《一路向北的火车》唱到第三遍
把心事写进备忘录
再一句一句删掉
如果你也听见
就把这一刻留在心里', 3);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (14, '老屋门前', '周野', 'images/gao_cover_folk.svg', '民谣', '伤感,治愈', '回忆,独处', '华语', 2018, 5560, '路灯把影子拉得很长
雨点敲着空荡的窗
旧照片泛着暖色
那年夏天还很年轻
（副歌）
《老屋门前》唱到第三遍
没说完的话留在昨天
连风都学会了轻声
如果你也听见
就把这一刻留在心里', 3);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (15, '麦田与风', '顾南山', 'images/gao_cover_folk.svg', '民谣', '舒缓,轻快', '学习,旅行', '华语', 2020, 6240, '时间在指尖慢下来
咖啡凉了也没关系
台灯下摊开一页纸
把想法慢慢写成字
（副歌）
《麦田与风》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 10);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (16, '街角节拍', 'KZ小北', 'images/gao_cover_rap.svg', '说唱', '燃,热血', '运动,通勤', '华语', 2022, 9010, '鼓点砸在心口上
把所有犹豫都烧光
汗水落在地面上
心跳比鼓点更响
（副歌）
《街角节拍》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 6);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (17, '不服来辩', '阿岚', 'images/gao_cover_rap.svg', '说唱', '燃,热血', '运动,独处', '华语', 2021, 8540, '鼓点砸在心口上
把所有犹豫都烧光
汗水落在地面上
心跳比鼓点更响
（副歌）
《不服来辩》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 6);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (18, '凌晨三点', 'KZ小北', 'images/gao_cover_rap.svg', '说唱', '孤独,伤感', '深夜,回忆', '华语', 2020, 7120, '房间里只剩钟摆声
城市睡了而我醒着
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《凌晨三点》唱到第三遍
把心事写进备忘录
再一句一句删掉
如果你也听见
就把这一刻留在心里', 1);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (19, '城市烟火', '阿岚', 'images/gao_cover_rap.svg', '说唱', '轻快,热血', '通勤,旅行', '华语', 2023, 7960, '脚步踩在阳光上
今天适合去远方
地铁穿过整座城市
人群里也有我的故事
（副歌）
《城市烟火》唱到第三遍
口袋里装满好心情
哼着歌就到家了
如果你也听见
就把这一刻留在心里', 2);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (20, '押韵日记', '老猫MC', 'images/gao_cover_rap.svg', '说唱', '轻快,治愈', '学习,通勤', '华语', 2018, 6530, '脚步踩在阳光上
今天适合去远方
台灯下摊开一页纸
把想法慢慢写成字
（副歌）
《押韵日记》唱到第三遍
口袋里装满好心情
哼着歌就到家了
如果你也听见
就把这一刻留在心里', 6);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (21, '霓虹脉冲', 'NEBULA', 'images/gao_cover_edm.svg', '电子', '燃,轻快', '运动,深夜', '英语', 2023, 8880, '鼓点砸在心口上
把所有犹豫都烧光
汗水落在地面上
心跳比鼓点更响
（副歌）
《霓虹脉冲》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 5);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (22, '深空回响', 'NEBULA', 'images/gao_cover_edm.svg', '电子', '舒缓,孤独', '深夜,学习', '英语', 2022, 7420, '时间在指尖慢下来
咖啡凉了也没关系
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《深空回响》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 10);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (23, '电流花园', '陆离', 'images/gao_cover_edm.svg', '电子', '轻快,治愈', '通勤,旅行', '华语', 2021, 6890, '脚步踩在阳光上
今天适合去远方
地铁穿过整座城市
人群里也有我的故事
（副歌）
《电流花园》唱到第三遍
口袋里装满好心情
哼着歌就到家了
如果你也听见
就把这一刻留在心里', 2);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (24, '午夜频率', '陆离', 'images/gao_cover_edm.svg', '电子', '燃,孤独', '深夜,独处', '华语', 2024, 8150, '鼓点砸在心口上
把所有犹豫都烧光
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《午夜频率》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 5);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (25, '失重飞行', 'AURORA-X', 'images/gao_cover_edm.svg', '电子', '舒缓,温柔', '学习,旅行', '英语', 2020, 7020, '时间在指尖慢下来
咖啡凉了也没关系
台灯下摊开一页纸
把想法慢慢写成字
（副歌）
《失重飞行》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 5);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (26, '像素心跳', 'AURORA-X', 'images/gao_cover_edm.svg', '电子', '轻快,热血', '运动,通勤', '英语', 2019, 6340, '脚步踩在阳光上
今天适合去远方
汗水落在地面上
心跳比鼓点更响
（副歌）
《像素心跳》唱到第三遍
口袋里装满好心情
哼着歌就到家了
如果你也听见
就把这一刻留在心里', 5);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (27, '长安旧梦', '云栖', 'images/gao_cover_guofeng.svg', '古风', '温柔,伤感', '回忆,深夜', '华语', 2019, 8560, '你说话时风很轻
像云落在肩上
旧照片泛着暖色
那年夏天还很年轻
（副歌）
《长安旧梦》唱到第三遍
我把这一刻收好
留给以后的夜晚
如果你也听见
就把这一刻留在心里', 7);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (28, '山河入画', '墨书白', 'images/gao_cover_guofeng.svg', '古风', '热血,舒缓', '旅行,学习', '华语', 2021, 7920, '脉搏跟着节拍加速
把天空都撞出裂缝
车窗外的风很自由
下一站还不知道名字
（副歌）
《山河入画》唱到第三遍
别问终点还有多远
此刻我们就是答案
如果你也听见
就把这一刻留在心里', 7);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (29, '青灯小筑', '云栖', 'images/gao_cover_guofeng.svg', '古风', '舒缓,孤独', '深夜,独处', '华语', 2017, 6640, '时间在指尖慢下来
咖啡凉了也没关系
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《青灯小筑》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 7);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (30, '折枝令', '墨书白', 'images/gao_cover_guofeng.svg', '古风', '伤感,温柔', '雨天,回忆', '华语', 2022, 7280, '路灯把影子拉得很长
雨点敲着空荡的窗
雨声替我说完
所有没说出口的话
（副歌）
《折枝令》唱到第三遍
没说完的话留在昨天
连风都学会了轻声
如果你也听见
就把这一刻留在心里', 7);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (31, '江湖未远', '白鹿辞', 'images/gao_cover_guofeng.svg', '古风', '热血,燃', '运动,通勤', '华语', 2023, 8030, '脉搏跟着节拍加速
把天空都撞出裂缝
汗水落在地面上
心跳比鼓点更响
（副歌）
《江湖未远》唱到第三遍
别问终点还有多远
此刻我们就是答案
如果你也听见
就把这一刻留在心里', 7);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (32, '逆风少年', '铁皮罐头', 'images/gao_cover_rock.svg', '摇滚', '热血,燃', '运动,通勤', '华语', 2018, 8220, '脉搏跟着节拍加速
把天空都撞出裂缝
汗水落在地面上
心跳比鼓点更响
（副歌）
《逆风少年》唱到第三遍
别问终点还有多远
此刻我们就是答案
如果你也听见
就把这一刻留在心里', 8);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (33, '破晓之前', '铁皮罐头', 'images/gao_cover_rock.svg', '摇滚', '燃,孤独', '深夜,独处', '华语', 2020, 7390, '鼓点砸在心口上
把所有犹豫都烧光
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《破晓之前》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 1);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (34, '城市废墟', '灰鲸乐队', 'images/gao_cover_rock.svg', '摇滚', '伤感,热血', '回忆,深夜', '华语', 2016, 6580, '路灯把影子拉得很长
雨点敲着空荡的窗
旧照片泛着暖色
那年夏天还很年轻
（副歌）
《城市废墟》唱到第三遍
没说完的话留在昨天
连风都学会了轻声
如果你也听见
就把这一刻留在心里', 8);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (35, '不肯低头', '灰鲸乐队', 'images/gao_cover_rock.svg', '摇滚', '燃,热血', '运动,学习', '华语', 2021, 7810, '鼓点砸在心口上
把所有犹豫都烧光
汗水落在地面上
心跳比鼓点更响
（副歌）
《不肯低头》唱到第三遍
这一秒不问结果
只管向前奔跑
如果你也听见
就把这一刻留在心里', 8);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (36, '最后一班地铁', '野声', 'images/gao_cover_rock.svg', '摇滚', '孤独,舒缓', '深夜,通勤', '华语', 2019, 6020, '房间里只剩钟摆声
城市睡了而我醒着
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《最后一班地铁》唱到第三遍
把心事写进备忘录
再一句一句删掉
如果你也听见
就把这一刻留在心里', 2);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (37, '蓝调午夜', 'Miles 蓝', 'images/gao_cover_jazz.svg', '爵士', '舒缓,温柔', '深夜,独处', '英语', 2015, 5890, '时间在指尖慢下来
咖啡凉了也没关系
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《蓝调午夜》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 9);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (38, '雨后的钢琴', '林小满', 'images/gao_cover_jazz.svg', '爵士', '治愈,舒缓', '雨天,学习', '华语', 2020, 6470, '把疲惫折成纸船
让它顺着急流漂远
雨声替我说完
所有没说出口的话
（副歌）
《雨后的钢琴》唱到第三遍
风把云层轻轻推开
阳光落在旧窗台
如果你也听见
就把这一刻留在心里', 10);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (39, '慢半拍', '林小满', 'images/gao_cover_jazz.svg', '爵士', '轻快,温柔', '通勤,旅行', '华语', 2022, 6210, '脚步踩在阳光上
今天适合去远方
地铁穿过整座城市
人群里也有我的故事
（副歌）
《慢半拍》唱到第三遍
口袋里装满好心情
哼着歌就到家了
如果你也听见
就把这一刻留在心里', 9);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (40, '老唱片', 'Miles 蓝', 'images/gao_cover_jazz.svg', '爵士', '舒缓,孤独', '回忆,深夜', '英语', 2013, 5340, '时间在指尖慢下来
咖啡凉了也没关系
旧照片泛着暖色
那年夏天还很年轻
（副歌）
《老唱片》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 1);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (41, '微醺时刻', '顾南山', 'images/gao_cover_jazz.svg', '爵士', '温柔,轻快', '独处,旅行', '华语', 2021, 5960, '你说话时风很轻
像云落在肩上
房间安静得刚刚好
我和自己聊了一整晚
（副歌）
《微醺时刻》唱到第三遍
我把这一刻收好
留给以后的夜晚
如果你也听见
就把这一刻留在心里', 9);
INSERT INTO gao_song (id, title, artist, cover, genre, mood_tags, scene_tags, language, year, popularity, lyric, playlist_id) VALUES (42, '深夜电台', '林小满', 'images/gao_cover_jazz.svg', '爵士', '舒缓,治愈', '深夜,学习', '华语', 2023, 6710, '时间在指尖慢下来
咖啡凉了也没关系
凌晨的街没有回声
屏幕的光照着侧脸
（副歌）
《深夜电台》唱到第三遍
窗外的树影轻轻摇
呼吸变得很轻
如果你也听见
就把这一刻留在心里', 9);

-- 测试数据：用户 15 条（1 位管理员，注册时间分布在近 7 天，供仪表盘折线图使用）
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (1, 'admin', 'e673f983ce0aada9be1afc7c96880413:9e2689c6f7ba7a47356591fa7d0d0d1129cc046bd5641decdd6674dac7ccacff9dffe12b5a561b258f3b485970161d7b16848c23cce59433d9d0086b63f0562a', '平台管理员', 'images/gao_avatar_admin.svg', 'admin', DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (2, 'gzk', '50a1134eeb8f882de813220fe3bac651:e22dff6e505639b0facdbee81bc1570ed8c97758720d884f080e03cf458f925211e852083f2c055f881e722cf801412040303f2e5bcfd8e60cb28a98a6181edf', '高梓括', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (3, 'user01', 'd328687ff57b9bae222223c068eb1eda:0b09cf640e61a518dbefccdf0afb1ab2c2fe9eb4c735ad518b32c72bf9d731ffac55378224999f513d539e02a557408c2919aee522950dd77484e0d5b6a4c26f', '听歌的01', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (4, 'user02', 'df2db9080b83ce27a812826d235537d7:3869013261f0b577270f80996bd7b5bb3982455e541a8839b89be857cc29436e1d258dffcfe11958bbfa8206b9275b6b3e1b12a418d6d8cae447f4e763df202e', '听歌的02', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (5, 'user03', '141bd957a6ce968783e1e6a18f2b6936:3042bf38733a70fdfbad866f91bd5303630e7dbbe683c066104a6401de9afd4e4cd6c72bcc666c1b5d03c9604e1f91afc44c7a4a8a37953db5f5a4fcb6dd8f8f', '听歌的03', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (6, 'user04', '81ec7dddc630848e75a1a916af135596:6544558051498ddc18cdc6d6cc0b1ad17490415c1e13aa943630a36b1e3c6fd6a411e10d055e10da6cd5f75b61ff265a3400d29d687b730fb137dec2f785d421', '听歌的04', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (7, 'user05', '62695b0c9e9bfdedf6e1bf8f5f781d38:63a638729f5046981a65c11df88f6579c373a0852f423a4e43af02d61c0635de48626f6a905f588d040dc6c12bce46f642ba064c0ba5a4263dd3cf38cd187d4f', '听歌的05', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (8, 'user06', 'e26a0c5e2bacbb7f7c07f1bca4f8159c:f55f709268a432d0091b5b3d3f65ab2822a45ddaa013644aee21ab5f250064ccc5ea3b710df4968293aa80b5e745ffec4f8cf4b93b3ba4d619585b7cc7018cf5', '听歌的06', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (9, 'user07', '244eabd5b56024a93a2c48825771b469:e29aed9faea00d5dd9639a382f7329a1638c5d597f70f8d4ef0da85cb9dba265b6d428b5f50299be6c3f64325c266b8442735efb91bb21b28592e0853673a420', '听歌的07', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (10, 'user08', 'eeb4c8a12639e10f7a129af92a9fd81b:5f419b625f4445146a652a3757547f898b4747fcdc62eea22420b6cc263a6e5ba58d3ee907ff786827ef78301d432d60313b2dbc4d70cc20c8e068103aec6fc1', '听歌的08', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (11, 'user09', '66238536a19e89f2b8ec1268bca4e324:d071ccff052729e2a19a3831a88381e52fa793c45a08df0eb90383618736481d63866b6d914df48e32a07efd81f0bff15586700d345549fb108e90724243bb18', '听歌的09', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (12, 'user10', '1293f0637a167d20489f1c0014a609e2:7134ece0aacc6bee569583285a3ed064f76484ead4a7612a4099243499296c2248b2900ea5d930c5668597faf0de12bfa1c6c3b0817db0277e5873a37bdeca6e', '听歌的10', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (13, 'user11', 'a6851098eb6e89df95f82ec8a29e507c:9410190d1d56f88ca7c03b6b296c1f4508d1712671fb4fc160166e345909d9c06dfbeaa572cf7c72eadd8ff94e5eb5aa2ec19a1a64c769703a4cbb37a71554d0', '听歌的11', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (14, 'user12', '812a37eaa95bc20bed80a81258a82b55:3ad023bfef8c4020a8008df20ebedf0423b9899e8dc157144fd51d835785189802acad2e2c0b74156cef89ff02cde0dc78b953f1ca2e8241c8bd7f255d521ffc', '听歌的12', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_user (id, username, password, nickname, avatar, role, created_at) VALUES (15, 'user13', '447a393b5622f2cbce9f1ed4654fd974:ecfffafc2a7bef48a654bb31c60bb9a8e031ac4bc43cfffa7c5b2ca69cf55bc23835e8326b025d934759e78558a6b9098472657e442993c1ae8d55b00f0572dc', '听歌的13', 'images/gao_avatar.svg', 'user', DATE_SUB(NOW(), INTERVAL 0 DAY));

-- 测试数据：收藏记录（按流派分簇，保证 Jaccard 相似度有区分度）
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 1, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 2, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 3, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 4, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 5, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 6, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 9, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (2, 10, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 1, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 2, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 3, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 4, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 5, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 6, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 7, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (3, 8, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 1, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 2, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 3, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 4, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 9, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 10, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 11, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (4, 12, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 5, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 6, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 7, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 8, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 21, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 22, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 9, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (5, 3, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 9, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 10, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 11, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 12, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 13, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 14, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 15, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (6, 1, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 11, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 12, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 13, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 14, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 15, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 2, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 3, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (7, 10, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 9, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 10, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 11, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 12, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 13, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 14, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 32, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (8, 33, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 16, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 17, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 18, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 19, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 20, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 3, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 4, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (9, 5, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 17, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 18, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 19, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 20, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 23, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 24, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (10, 25, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 21, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 22, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 23, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 24, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 25, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 26, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 16, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (11, 17, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (12, 22, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (12, 23, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (12, 24, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (12, 25, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (12, 26, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (12, 12, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 27, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 28, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 29, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 30, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 31, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 6, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 7, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (13, 8, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 32, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 33, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 34, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 35, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 36, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 14, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (14, 15, DATE_SUB(NOW(), INTERVAL 6 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 37, DATE_SUB(NOW(), INTERVAL 0 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 38, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 39, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 40, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 41, DATE_SUB(NOW(), INTERVAL 4 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 42, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_like (user_id, song_id, created_at) VALUES (15, 26, DATE_SUB(NOW(), INTERVAL 6 DAY));

-- 校验：各表数据量
SELECT 'gao_playlist' AS gaoTable, COUNT(*) AS gaoTotal FROM gao_playlist UNION ALL SELECT 'gao_song', COUNT(*) FROM gao_song UNION ALL SELECT 'gao_user', COUNT(*) FROM gao_user UNION ALL SELECT 'gao_like', COUNT(*) FROM gao_like;
```

## 2026-12-07 封面图片由 SVG 占位图替换为真实图片

说明：把歌曲、歌单封面从本地生成的 SVG 占位图替换为用户提供的真实图片（webp/jpg），
文件存放于 frontend/images/，命名规则为 gao_cover_<流派英文>.webp|jpg。

```sql
-- 歌曲封面按流派统一替换（42 行）
UPDATE gao_song SET cover = 'images/gao_cover_pop.webp' WHERE genre = '流行';
UPDATE gao_song SET cover = 'images/gao_cover_folk.webp' WHERE genre = '民谣';
UPDATE gao_song SET cover = 'images/gao_cover_rap.webp' WHERE genre = '说唱';
UPDATE gao_song SET cover = 'images/gao_cover_edm.webp' WHERE genre = '电子';
UPDATE gao_song SET cover = 'images/gao_cover_guofeng.jpg' WHERE genre = '古风';
UPDATE gao_song SET cover = 'images/gao_cover_rock.webp' WHERE genre = '摇滚';
UPDATE gao_song SET cover = 'images/gao_cover_jazz.webp' WHERE genre = '爵士';

-- 歌单封面按分类替换（10 行）
UPDATE gao_playlist SET cover = 'images/gao_cover_pop.webp' WHERE category = '流行';
UPDATE gao_playlist SET cover = 'images/gao_cover_folk.webp' WHERE category = '民谣';
UPDATE gao_playlist SET cover = 'images/gao_cover_rap.webp' WHERE category = '说唱';
UPDATE gao_playlist SET cover = 'images/gao_cover_edm.webp' WHERE category = '电子';
UPDATE gao_playlist SET cover = 'images/gao_cover_guofeng.jpg' WHERE category = '古风';
UPDATE gao_playlist SET cover = 'images/gao_cover_rock.webp' WHERE category = '摇滚';
UPDATE gao_playlist SET cover = 'images/gao_cover_jazz.webp' WHERE category = '爵士';
UPDATE gao_playlist SET cover = 'images/gao_cover_night.webp' WHERE category = '深夜';
UPDATE gao_playlist SET cover = 'images/gao_cover_commute.webp' WHERE category = '通勤';
UPDATE gao_playlist SET cover = 'images/gao_cover_study.jpg' WHERE category = '学习';

-- 校验：每类封面的歌曲数量
SELECT cover, COUNT(*) FROM gao_song GROUP BY cover;
```

- 执行时间：2026-12-07

## 2026-12-14（扩展功能：歌曲评论表 + 播放历史表）

执行顺序：先建 `gao_comment`，再建 `gao_history`，然后插入测试数据（评论 16 条、播放历史 10 条）。
同一份 SQL 已同步写入 `backend/sql/gao_init.sql`（在 gao_like 测试数据之后、校验 SELECT 之前），并补充了两张表的 DROP 语句，保证可完整重建。
执行方式：Node + mysql2（`multipleStatements: true`），库名取 backend/.env 的 DB_NAME。

```sql
-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
SET NAMES utf8mb4;
DROP TABLE IF EXISTS gao_history;
DROP TABLE IF EXISTS gao_comment;

-- 表 5：歌曲评论
CREATE TABLE gao_comment (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  song_id INT NOT NULL COMMENT '歌曲 id',
  user_id INT NOT NULL COMMENT '评论用户 id',
  content VARCHAR(300) NOT NULL COMMENT '评论内容（1~300 字）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (id),
  KEY idx_song (song_id),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='歌曲评论表';

-- 表 6：播放历史（同一用户同一首歌只保留最近一次播放时间）
CREATE TABLE gao_history (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id INT NOT NULL COMMENT '用户 id',
  song_id INT NOT NULL COMMENT '歌曲 id',
  played_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '最近播放时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_song (user_id, song_id),
  KEY idx_played (played_at),
  KEY idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='播放历史表';

-- 测试数据：评论 16 条（user_id 取 2~15，song_id 取 1~42）
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 3, '副歌一响，整条通勤路都变成了电影里的长镜头。', DATE_SUB(NOW(), INTERVAL 8 MINUTE));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 5, '林晚星的咬字太温柔了，像有人贴着耳朵说话。', DATE_SUB(NOW(), INTERVAL 26 MINUTE));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 9, '单曲循环第三十遍，风好像真的把云层推开了。', DATE_SUB(NOW(), INTERVAL 55 MINUTE));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 2, '跑步时随机到这首，配速都不知不觉快了一点。', DATE_SUB(NOW(), INTERVAL 2 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 6, '副歌前那个停顿处理得真好，情绪攒得刚刚好。', DATE_SUB(NOW(), INTERVAL 4 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 10, '循环了一整晚，睡前还在哼那句“如果你也听见”。', DATE_SUB(NOW(), INTERVAL 6 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (1, 14, '希望下次现场能听到这首，一定很好哭。', DATE_SUB(NOW(), INTERVAL 9 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (2, 4, '凌晨下班听这首，霓虹和耳机是同一种颜色。', DATE_SUB(NOW(), INTERVAL 3 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (2, 7, '鼓点很稳，写代码的时候当背景音刚刚好。', DATE_SUB(NOW(), INTERVAL 5 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (3, 11, '木吉他前奏一出来，就想起高中门口那条巷子。', DATE_SUB(NOW(), INTERVAL 7 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (5, 12, '电子音色铺得很满，戴上耳机有一点点失重感。', DATE_SUB(NOW(), INTERVAL 10 HOUR));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (7, 6, '古风编曲里那段笛子太漂亮，循环到停不下来。', DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (10, 13, '备考期间一直在听这首，安静但一点都不催眠。', DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (14, 8, '节奏一进来就想跟着晃，在地铁上差点跳起来。', DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (16, 10, '歌词里的故事感很足，适合一个人慢慢听完。', DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_comment (song_id, user_id, content, created_at) VALUES (20, 15, '现场版更炸，希望以后能抢到一次前排的票。', DATE_SUB(NOW(), INTERVAL 4 DAY));

-- 测试数据：播放历史 10 条（user 2 八条、user 3 与 user 15 各一条）
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 1, DATE_SUB(NOW(), INTERVAL 5 MINUTE));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 3, DATE_SUB(NOW(), INTERVAL 40 MINUTE));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 5, DATE_SUB(NOW(), INTERVAL 2 HOUR));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 8, DATE_SUB(NOW(), INTERVAL 6 HOUR));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 12, DATE_SUB(NOW(), INTERVAL 1 DAY));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 16, DATE_SUB(NOW(), INTERVAL 2 DAY));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 21, DATE_SUB(NOW(), INTERVAL 3 DAY));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (2, 26, DATE_SUB(NOW(), INTERVAL 5 DAY));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (3, 4, DATE_SUB(NOW(), INTERVAL 30 MINUTE));
INSERT INTO gao_history (user_id, song_id, played_at) VALUES (15, 30, DATE_SUB(NOW(), INTERVAL 1 HOUR));

-- 校验：各表数据量
SELECT 'gao_playlist' AS gaoTable, COUNT(*) AS gaoTotal FROM gao_playlist
UNION ALL SELECT 'gao_song', COUNT(*) FROM gao_song
UNION ALL SELECT 'gao_user', COUNT(*) FROM gao_user
UNION ALL SELECT 'gao_like', COUNT(*) FROM gao_like
UNION ALL SELECT 'gao_comment', COUNT(*) FROM gao_comment
UNION ALL SELECT 'gao_history', COUNT(*) FROM gao_history;
```

执行结果：gao_comment 16 行、gao_history 11 行（10 条测试数据 + 1 条来自 `POST /api/history` 接口实测，songId=7）；接口删除测试用评论已同步补回，数据与脚本一致。
- 执行时间：2026-12-14