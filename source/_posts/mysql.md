---
title: MySQL的一些命令
date: 2025-02-18 22:05:00
tags: MySQL
top_img: transparent
cover: https://tuchuang.voooe.cn/images/2025/03/03/37.jpg
copyright_info: 此文章版权归Ethereal所有，如有转载，请注明来自原作者
categories:
  - 技术
  - 数据库
  - MySQL
---
{% note info modern %}这篇是用来记命令的，教学视频是看黑马程序员的{% endnote %}
# 开始
注意：得先安装和配置好MySQL,再Windows搜索里找到**MySQL 8.0 Command Line Client**这个终端程序。打开进入终端，提示信息会让你输入密码(就是你配置MySQL用户root的那个密码)一般都是:**123456**。 
## 显示当前所有数据库 
```MySQL
show databases; 
```
效果:
```MySQL
+--------------------+
| Database           |
+--------------------+
| information_schema |
| itcast             |
| itheima            |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
6 rows in set (0.00 sec)
```
## 查询当前数据库
```MySQL
select database(); 
```
效果:
当前还未进到任何数据库中所以是NULL(空)。
```MySQL
+------------+
| database() |
+------------+
| NULL       |
+------------+
1 row in set (0.00 sec)
```
## 创建一个名为test1的数据库
```MySQL
create database test1;   
```
效果：
```MySQL
Query OK, 1 row affected (0.01 sec)
```
出现以上提示，说明是创建成功的  
# Navicat-数据库管理工具
如果我们一直在终端的环境下敲打命令，查看结果就是一片黑乎乎的背景和一堆的白色字母，是不是单调很多， 接下来我们就来使用一款可视化工具————Navicat。  
**Q**:  **为什么说要用Navicat啊?**  
**站长**：**我也不知道哇，只不过很多企业都用这个。**   
**Q**: **JetBrains全家桶里也有DataGrip(数据库管理工具)**  
**站长**:  **DataGrip我也用过，但里面都是图形化界面，我想初学者还是从敲命令一步一步来吧。**  
**1、** 打开浏览器，搜索[Navicat官网](https://www.navicat.com.cn/)，在最上面导航栏那处找到-**产品**-这个选项，点击，在那么多的Navicat版本里我们一直往下划，找到**Navicat Premium Lite**这一介绍，对就是这里，然后选择这里的Navicat下载。  
**2、** 安装包下好，安装好，之后还会让你注册一个账号，不会太久的。全部弄完来到Navicat的页面-->![-2025-03-11-201918.png](https://tuchuang.voooe.cn/images/2025/03/11/-2025-03-11-201918.png)
这里有一个我先前就弄好的，所以我们重新连接之前配置好的数据库。  
**3、** 点击上面一行第一个的**连接**，在出现的页面中勾选MySQL方框，选择MySQL图标。
![-2025-03-11-202010.png](https://tuchuang.voooe.cn/images/2025/03/11/-2025-03-11-202010.png)  
**4、** 连接名称随你，哪个密码就是你最开始配置MySQL的root的密码。
**5、** 点击最下面的测试连接，没有红色报错就是测试成功。

![159c811a2714c9bcc085c790885d65b2.gif](https://tuchuang.voooe.cn/images/2025/01/01/159c811a2714c9bcc085c790885d65b2.gif)
{% note info modern %}未完待续{% endnote %}