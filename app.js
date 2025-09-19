// Author: Roman H
// Date: September 2025
// Description: IBM i & Db2 for i September 2025 Updates Application

const appData = {
  "metadata": {
    "title": "IBM i & Db2 for i September 2025 Updates",
    "presentationDate": "September 2025",
    "presenter": "Sue Romano, Db2 for i Development",
    "totalFeatures": 54,
    "totalCodeExamples": 105,
    "versionsSupported": ["IBM i 7.4", "IBM i 7.5", "IBM i 7.6"]
  },
  "coreEnhancements": {
    "Data Change Table Reference": {
      "description": "Expanded OLD TABLE, NEW TABLE, and FINAL TABLE support for UPDATE and DELETE operations",
      "impact": "Enable sophisticated audit trails, data lineage tracking, and real-time impact analysis",
      "version": "IBM i 7.6",
      "technicalDetails": "Captures before-and-after snapshots of data changes in real-time. OLD TABLE shows values before triggers, NEW TABLE shows values after completion but before RI constraints, FINAL TABLE guarantees no further changes.",
      "useCases": ["Data governance", "Compliance tracking", "Real-time analytics", "Audit trails", "Change data capture"],
      "businessValue": "Organizations can implement  data governance strategies directly at the database level, reducing complexity and improving compliance with regulations like GDPR and SOX.",
      "codeExamples": {
        "INSERT with FINAL TABLE": {
          "title": "Insert Employee with Generated Values",
          "code": `-- Insert a new employee and return the generated values
SELECT * FROM FINAL TABLE (
  INSERT INTO toystore.employee (empno, firstnme, midinit, lastname, workdept, phoneno, hiredate, job, edlevel, sex, birthdate, salary, bonus, comm)
  VALUES('200350', 'Glad', '2', 'Behere', 'E21', '9876', CURRENT DATE, 'FIELDREP', 14, 'M', '2001-09-04', 20000, 0, 0)
);`,
          "description": "Returns the complete inserted row with any generated or computed values."
        },
        "UPDATE with FINAL TABLE": {
          "title": "Track Bonus Changes with Audit Trail",
          "code": `-- Give a bonus to the SOFTWARE SUPPORT team and track changes
SELECT empno, lastname, empid, oldbonus, bonus AS newbonus, changedrrn
FROM FINAL TABLE (
  UPDATE toystore.employee e
  INCLUDE (oldbonus DECIMAL(9,2), changedrrn BIGINT)
  SET bonus = bonus + 1000,
      oldbonus = bonus,
      changedrrn = RRN(e)
  WHERE workdept = 'E21'
);`,
          "description": "Captures both old and new bonus values plus the RRN for audit tracking."
        },
        "DELETE with OLD TABLE": {
          "title": "Capture Employee Data Before Retirement",
          "code": `-- Capture employee data before retirement
SELECT empno, firstnme, lastname, yearsofservice
FROM OLD TABLE (
  DELETE FROM toystore.employee e
  INCLUDE (yearsofservice INTEGER)
  SET yearsofservice = YEAR(CURRENT DATE) - hiredate
  WHERE empno = '000120'
);`,
          "description": "Preserves employee information including calculated years of service before deletion."
        },
        "Parallel Processing Example": {
          "title": "Parallel Processing Enhancement",
          "code": `-- Traditional single-threaded approach
UPDATE kraken77.itemfact 
SET quantity = quantity + 1 
WHERE MONTH = 3;

-- With parallel processing (IBM i 7.6)
-- Requires Option 26 Db2 Symmetric Multiprocessing
SELECT * FROM FINAL TABLE (
  UPDATE kraken77.itemfact 
  SET quantity = quantity + 1 
  WHERE MONTH = 3
);`,
          "description": "Demonstrates performance improvement with parallel processing capabilities."
        }
      },
      "implementationNotes": "Requires Option 26 Db2 Symmetric Multiprocessing for parallel operations. Degree controlled via QAQQINI, CHGQRYA, or OVERRIDE_QAQQINI procedure.",
      "relatedFeatures": ["Parallel Processing", "Audit Journal Data Mart"]
    },
    "Parallel Processing": {
      "description": "UPDATE and DELETE statements now support parallel processing using SMP",
      "impact": "Dramatically reduce processing time for large-scale data operations",
      "version": "IBM i 7.6",
      "technicalDetails": "Previously single-threaded UPDATE and DELETE operations now leverage symmetric multiprocessing (SMP). Requires Option 26 Db2 Symmetric Multiprocessing. Degree controllable via QAQQINI, CHGQRYA, or OVERRIDE_QAQQINI.",
      "useCases": ["Batch processing", "Data warehouse operations", "Large table maintenance", "ETL processes"],
      "businessValue": "Processing massive datasets efficiently. Financial institutions processing millions of transactions and healthcare systems managing patient records see substantial performance improvements.",
      "codeExamples": {
        "Basic Parallel Update": {
          "title": "Enable Parallel Processing for Large Updates",
          "code": `-- Enable parallel processing for large updates
UPDATE large_transaction_table
SET status = 'PROCESSED'
WHERE process_date = CURRENT DATE - 1 DAYS;

-- Monitor parallel degree
SELECT * FROM QSYS2.ACTIVE_QUERY_INFO();`,
          "description": "Basic parallel update operation with monitoring capabilities."
        },
        "Control Parallel Degree": {
          "title": "Control Parallel Degree via QAQQINI",
          "code": `-- Set parallel degree via QAQQINI override
CALL QSYS2.OVERRIDE_QAQQINI(1, 'PARALLEL_DEGREE', '4');

-- Large batch operation with controlled parallelism
UPDATE inventory_master
SET last_updated = CURRENT TIMESTAMP,
    status = 'CURRENT'
WHERE last_updated < CURRENT DATE - 30 DAYS;`,
          "description": "Demonstrates how to control the degree of parallelism for optimal performance."
        },
        "Monitor Performance": {
          "title": "Monitor Query Performance",
          "code": `-- Check query performance before and after
SELECT job_name, elapsed_time, cpu_time, parallel_degree
FROM QSYS2.QUERY_SUPERVISOR
WHERE statement_text LIKE '%UPDATE%'
ORDER BY elapsed_time DESC;`,
          "description": "Performance monitoring to validate parallel processing benefits."
        }
      },
      "implementationNotes": "Monitor system resources during parallel operations. Consider peak usage times and adjust parallel degree accordingly.",
      "relatedFeatures": ["Query Engine Enhancements", "Performance Services"]
    },
    "SQL Query Engine Enhancements": {
      "description": "64-bit QRO hash values, enhanced AQP, multi-key index utilization, lock wait information",
      "impact": "Better performance for complex analytical queries and real-time decision-making capability",
      "version": "IBM i 7.6",
      "technicalDetails": "64-bit QRO hash values virtually eliminate hash collisions. Enhanced Adaptive Query Processing (AQP) dynamically adjusts hash table sizes. New data access method for multi-key indexes with complex predicates. Lock wait information in Database Monitor and Visual Explain.",
      "useCases": ["Business intelligence", "Complex analytics", "Performance monitoring", "Query optimization"],
      "businessValue": "Complex analytical queries that previously took hours can now complete in minutes, enabling real-time decision-making and supporting AI and machine learning workloads.",
      "codeExamples": {
        "Complex Query Optimization": {
          "title": "Complex Analytical Query with Enhancements",
          "code": `-- Complex analytical query benefiting from enhancements
SELECT 
  c.customer_name,
  p.product_category,
  SUM(o.order_amount) as total_sales,
  COUNT(DISTINCT o.order_id) as order_count,
  AVG(o.order_amount) as avg_order_value
FROM customers c
INNER JOIN orders o ON c.customer_id = o.customer_id
INNER JOIN products p ON o.product_id = p.product_id
WHERE o.order_date BETWEEN '2025-01-01' AND '2025-09-30'
  AND c.customer_region IN ('NORTH', 'SOUTH', 'EAST')
  AND p.product_status = 'ACTIVE'
GROUP BY c.customer_name, p.product_category
HAVING SUM(o.order_amount) > 10000
ORDER BY total_sales DESC;`,
          "description": "Complex multi-table analytical query that benefits from enhanced query engine."
        },
        "Monitor Query Performance": {
          "title": "Query Execution Statistics",
          "code": `-- Check query execution statistics
SELECT 
  statement_text,
  total_execution_time,
  average_execution_time,
  number_executions,
  query_hash_value
FROM QSYS2.QUERY_SUPERVISOR
WHERE statement_text LIKE '%analytical%'
ORDER BY average_execution_time DESC;`,
          "description": "Monitor query performance to validate optimization improvements."
        },
        "Index Usage Analysis": {
          "title": "Analyze Index Effectiveness",
          "code": `-- Analyze index effectiveness
SELECT 
  schema_name,
  table_name,
  index_name,
  times_used,
  last_used,
  maintenance_cost
FROM QSYS2.CONDENSED_INDEX_ADVICE
WHERE schema_name = 'SALES_DATA'
ORDER BY times_used DESC;`,
          "description": "Analyze how indexes are being utilized with the enhanced query engine."
        }
      },
      "implementationNotes": "Monitor hash collision rates and plan cache efficiency. Use Visual Explain to verify optimization improvements.",
      "relatedFeatures": ["Performance Services", "Index Advisor"]
    },
    "Multifactor Authentication": {
      "description": "CHECK_TOTP and CHANGE_TOTP_KEY functions with enhanced security views",
      "impact": "Built-in security features eliminate need for third-party solutions",
      "version": "IBM i 7.6",
      "technicalDetails": "New CHECK_TOTP scalar function and CHANGE_TOTP_KEY table function. Enhanced SECURITY_INFO, USER_INFO, and USER_INFO_BASIC views provide  security management capabilities through SQL.",
      "useCases": ["User authentication", "Security management", "Compliance requirements", "Access control"],
      "businessValue": "As cyber threats evolve, these built-in security features eliminate the need for complex third-party security solutions, reducing costs while improving security posture.",
      "codeExamples": {
        "TOTP Setup": {
          "title": "Configure TOTP for User Authentication",
          "code": `-- Configure TOTP for user authentication
-- First, generate TOTP key for user
SELECT * FROM TABLE(
  QSYS2.CHANGE_TOTP_KEY(
    user_profile => 'JDOE',
    action => 'GENERATE'
  )
);

-- Verify TOTP code
VALUES QSYS2.CHECK_TOTP(
  user_profile => 'JDOE',
  totp_code => '123456'
);`,
          "description": "Setup and verification of Time-based One-Time Password authentication."
        },
        "Security Information": {
          "title": "Review MFA Usage Across System",
          "code": `-- Review MFA usage across system
SELECT 
  authorization_name,
  mfa_enabled,
  totp_configured,
  last_signon_timestamp
FROM QSYS2.USER_INFO
WHERE user_creator <> '*IBM'
ORDER BY last_signon_timestamp DESC;

-- Check security configuration
SELECT 
  system_value_name,
  current_character_value,
  pending_character_value
FROM QSYS2.SECURITY_INFO
WHERE system_value_name LIKE '%PASSWORD%'
   OR system_value_name LIKE '%SIGNON%';`,
          "description": "Comprehensive security configuration review and MFA status monitoring."
        },
        "User Management": {
          "title": "Monitor User Authentication Attempts",
          "code": `-- Monitor user authentication attempts
SELECT 
  user_name,
  entry_timestamp,
  violation_type,
  remote_address
FROM audit_datamart.audit_journal_pw
WHERE entry_timestamp >= CURRENT DATE - 7 DAYS
ORDER BY entry_timestamp DESC;`,
          "description": "Track authentication attempts and security violations for compliance."
        }
      },
      "implementationNotes": "Integrate with existing authentication systems. Consider backup authentication methods for critical users.",
      "relatedFeatures": ["Security Services", "Audit Services"]
    },
    "Built-in Functions": {
      "description": "GENERATE_UUID, GENERATE_UUID_BINARY, VERIFY_NAME, SQLSTATE_INFO",
      "impact": "Support for microservices architectures, API development, cloud-native patterns",
      "version": "IBM i 7.5/7.6",
      "technicalDetails": "GENERATE_UUID returns CHAR(36) formatted UUID v4. GENERATE_UUID_BINARY returns BINARY(16) UUID. VERIFY_NAME validates system and SQL names. SQLSTATE_INFO provides SQLSTATE/SQLCODE mapping.",
      "useCases": ["API development", "Microservices", "Modern application patterns", "Error handling", "Data integration"],
      "businessValue": "Positions IBM i as a first-class platform for modern application development, supporting containerization, API-first architectures, and integration with cloud services.",
      "codeExamples": {
        "UUID Generation": {
          "title": "UUID Generation for Modern Applications",
          "code": `-- Generate string UUID (CHAR(36))
VALUES GENERATE_UUID();
-- Result: '550e8400-e29b-41d4-a716-446655440000'

-- Generate binary UUID (BINARY(16)) - more efficient storage
VALUES GENERATE_UUID_BINARY();

-- Practical table usage
CREATE TABLE api_requests (
  request_id BINARY(16) DEFAULT GENERATE_UUID_BINARY(),
  endpoint VARCHAR(200),
  request_timestamp TIMESTAMP DEFAULT CURRENT TIMESTAMP,
  response_time DECIMAL(10,3)
);

-- Insert with automatic UUID generation
INSERT INTO api_requests (endpoint, response_time)
VALUES ('/api/customers', 142.5);`,
          "description": "Modern UUID generation for API development and microservices architecture."
        },
        "Name Validation": {
          "title": "Validate Object Names for Dynamic SQL",
          "code": `-- Validate object names for dynamic SQL generation
WITH test_names(name_to_check) AS (
  VALUES 
    ('VALID_NAME'),
    ('INVALID.NAME'),
    ('TOO-LONG-NAME-EXCEEDING-LIMITS'),
    ('123STARTS_WITH_NUMBER')
)
SELECT 
  name_to_check,
  QSYS2.VERIFY_NAME(name_to_check, 'SYSTEM') AS valid_system_name,
  QSYS2.VERIFY_NAME(name_to_check, 'SQL') AS valid_sql_name
FROM test_names;

-- Safe dynamic SQL with name validation
CREATE OR REPLACE PROCEDURE validate_and_query(
  IN schema_name VARCHAR(128),
  IN table_name VARCHAR(128)
)
BEGIN
  DECLARE sql_stmt VARCHAR(1000);
  
  IF QSYS2.VERIFY_NAME(schema_name, 'SQL') = 1 AND
     QSYS2.VERIFY_NAME(table_name, 'SQL') = 1 THEN
    SET sql_stmt = 'SELECT COUNT(*) FROM ' || schema_name || '.' || table_name;
    CALL QSYS2.QCMDEXC('RUNSQL SQL(''' || sql_stmt || ''')');
  ELSE
    SIGNAL SQLSTATE '22023' SET MESSAGE_TEXT = 'Invalid object name provided';
  END IF;
END;`,
          "description": "Secure dynamic SQL generation with built-in name validation."
        },
        "Error Code Analysis": {
          "title": "Comprehensive Error Analysis",
          "code": `-- Lookup SQLSTATE information
SELECT 
  sqlstate_value,
  sqlcode_value,
  sqlstate_detail
FROM QSYS2.SQLSTATE_INFO
WHERE sqlcode_value = -913;

-- Comprehensive error analysis with message text
SELECT 
  s.sqlstate_value,
  s.sqlcode_value,
  s.sqlstate_detail,
  c.message_text
FROM QSYS2.SQLSTATE_INFO s,
     TABLE(SYSTOOLS.SQLCODE_INFO(s.sqlcode_value)) c
WHERE s.sqlstate_value LIKE '57%'
ORDER BY s.sqlcode_value;`,
          "description": "Enhanced error handling with detailed SQLSTATE and SQLCODE information."
        }
      },
      "implementationNotes": "Use binary UUIDs for better performance and storage efficiency. Always validate names in dynamic SQL scenarios.",
      "relatedFeatures": ["Application Services", "Utility Services"]
    },
    "Audit Journal Data Mart": {
      "description": "Enhanced filtering capabilities for granular data mart creation",
      "impact": "More precise audit trail management and compliance reporting",
      "version": "IBM i 7.4/7.5",
      "technicalDetails": "Supports filters to limit rows added to data mart tables. 43 audit journal helper functions available for comprehensive analysis.",
      "useCases": ["Compliance reporting", "Security analysis", "Audit trail management", "Regulatory requirements"],
      "businessValue": "Simplified audit trail analysis and regulatory compliance with granular control over what data is captured and analyzed.",
      "codeExamples": {
        "Create Filtered Data Mart": {
          "title": "Create Filtered Data Mart for Security Analysis",
          "code": `-- Create library for audit data mart
CL: CRTLIB AUDDMART;
CL: RVKOBJAUT OBJ(AUDDMART) OBJTYPE(*LIB) USER(*PUBLIC) AUT(*ALL);

-- Create data mart for Authority Failure entries with filtering
CALL QSYS2.MANAGE_AUDIT_JOURNAL_DATAMART(
  journal_entry_type => 'AF',
  datamart_library => 'AUDDMART',
  starting_timestamp => '*FIRST',
  ending_timestamp => DEFAULT,
  datamart_action => 'CREATE',
  datamart_filter => 'VIOLATION_TYPE = ''A'''
);

-- Create data mart for registration failures
CALL QSYS2.MANAGE_AUDIT_JOURNAL_DATAMART(
  journal_entry_type => 'GR',
  datamart_library => 'DMARTLIB',
  starting_timestamp => CURRENT DATE - 5 DAYS,
  ending_timestamp => CURRENT TIMESTAMP,
  datamart_action => 'CREATE',
  datamart_filter => 'ENTRY_TYPE = ''F'' AND FUNCTION = ''REGISTRATION OPERATION USAGE FAILURE'''
);`,
          "description": "Create targeted audit data marts with filtering for specific security events."
        },
        "Maintain Data Mart": {
          "title": "Maintain and Monitor Data Mart",
          "code": `-- Add new entries to existing data mart
CALL QSYS2.MANAGE_AUDIT_JOURNAL_DATAMART(
  journal_entry_type => 'AF',
  datamart_library => 'AUDDMART',
  starting_timestamp => '*CONTINUE',
  ending_timestamp => NULL,
  datamart_action => 'ADD'
);

-- Check data mart information
SELECT * FROM QSYS2.AUDIT_JOURNAL_DATAMART_INFO
WHERE journal_entry_type = 'AF';`,
          "description": "Ongoing maintenance and monitoring of audit data marts."
        },
        "Analyze Audit Data": {
          "title": "Comprehensive Security Analysis",
          "code": `-- Daily authority failure analysis
SELECT 
  DATE(entry_timestamp) AS failure_date,
  user_name,
  object_name,
  COUNT(*) AS failure_count
FROM auddmart.audit_journal_af
WHERE entry_timestamp >= CURRENT DATE - 30 DAYS
GROUP BY DATE(entry_timestamp), user_name, object_name
HAVING COUNT(*) > 5
ORDER BY failure_date DESC, failure_count DESC;

-- Security trend analysis
WITH daily_failures AS (
  SELECT 
    DATE(entry_timestamp) AS failure_date,
    COUNT(*) AS daily_failures
  FROM auddmart.audit_journal_af
  WHERE entry_timestamp >= CURRENT DATE - 90 DAYS
  GROUP BY DATE(entry_timestamp)
)
SELECT 
  failure_date,
  daily_failures,
  AVG(daily_failures) OVER (
    ORDER BY failure_date 
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ) AS seven_day_average
FROM daily_failures
ORDER BY failure_date DESC;`,
          "description": "Advanced security trend analysis using audit data marts."
        }
      },
      "implementationNotes": "Schedule regular data mart updates. Monitor data mart size and performance impact on audit journal processing.",
      "relatedFeatures": ["Security Services", "Audit Services", "Journal Services"]
    },
    "JSON SQL Functions": {
      "description": "Enhanced JSON support with new SQL functions for JSON processing and manipulation",
      "impact": "Native JSON processing capabilities for modern application development",
      "version": "IBM i 7.6",
      "technicalDetails": "New JSON functions including JSON_OBJECT, JSON_ARRAY, JSON_QUERY, JSON_VALUE, and JSON_TABLE for comprehensive JSON data handling in SQL.",
      "useCases": ["API development", "Modern web applications", "Data integration", "NoSQL-style operations"],
      "businessValue": "Enables seamless integration with modern web services and APIs, supporting hybrid SQL-NoSQL application architectures.",
      "codeExamples": {
        "JSON Object Creation": {
          "title": "Creating JSON Objects from Relational Data",
          "code": `-- Create JSON objects from employee data
SELECT empno, 
       JSON_OBJECT(
         'name' VALUE firstnme || ' ' || lastname,
         'department' VALUE workdept,
         'salary' VALUE salary,
         'hire_date' VALUE VARCHAR_FORMAT(hiredate, 'YYYY-MM-DD')
       ) AS employee_json
FROM toystore.employee
WHERE workdept = 'A00';`,
          "description": "Converts relational employee data into JSON format for API responses."
        },
        "JSON Data Extraction": {
          "title": "Extracting Data from JSON Columns",
          "code": `-- Extract specific values from JSON data
SELECT order_id,
       JSON_VALUE(order_data, '$.customer.name') AS customer_name,
       JSON_VALUE(order_data, '$.total_amount' RETURNING DECIMAL(10,2)) AS total,
       JSON_QUERY(order_data, '$.items[*].product_name') AS product_list
FROM orders_json
WHERE JSON_VALUE(order_data, '$.status') = 'completed';`,
          "description": "Demonstrates extracting specific values and arrays from JSON data stored in database columns."
        },
        "JSON Table Function": {
          "title": "Converting JSON Arrays to Relational Data",
          "code": `-- Convert JSON array to relational table
SELECT jt.product_id, jt.product_name, jt.quantity, jt.price
FROM orders_json o,
     JSON_TABLE(o.order_data, '$.items[*]' 
       COLUMNS(
         product_id INTEGER PATH '$.id',
         product_name VARCHAR(100) PATH '$.name',
         quantity INTEGER PATH '$.qty',
         price DECIMAL(10,2) PATH '$.price'
       )
     ) AS jt
WHERE o.order_id = 12345;`,
          "description": "Transforms JSON array data into a relational table format for standard SQL processing."
        }
      },
      "implementationNotes": "Consider indexing strategies for JSON columns and performance implications of complex JSON queries.",
      "relatedFeatures": ["Built-in Functions", "Application Services"]
    },
    "Advanced Analytics Functions": {
      "description": "New statistical and analytical SQL functions for advanced data analysis",
      "impact": "Built-in analytical capabilities reducing need for external analytics tools",
      "version": "IBM i 7.6",
      "technicalDetails": "Includes window functions, statistical functions like PERCENTILE, STDDEV, VARIANCE, and advanced aggregation functions for complex analytical queries.",
      "useCases": ["Business intelligence", "Statistical analysis", "Trend analysis", "Performance metrics"],
      "businessValue": "Enables sophisticated data analysis directly in the database, reducing data movement and improving analytical performance.",
      "codeExamples": {
        "Statistical Analysis": {
          "title": "Sales Performance Analysis with Statistics",
          "code": `-- Advanced statistical analysis of sales performance
SELECT 
  sales_region,
  COUNT(*) as total_sales,
  AVG(sale_amount) as avg_sale,
  STDDEV(sale_amount) as std_deviation,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY sale_amount) as median_sale,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY sale_amount) as top_5_percent
FROM sales_data
WHERE sale_date >= CURRENT DATE - 12 MONTHS
GROUP BY sales_region
ORDER BY avg_sale DESC;`,
          "description": "Comprehensive statistical analysis of sales data including standard deviation and percentiles."
        },
        "Window Functions": {
          "title": "Running Totals and Ranking Analysis",
          "code": `-- Advanced window functions for trend analysis
SELECT 
  sale_date,
  sale_amount,
  SUM(sale_amount) OVER (ORDER BY sale_date ROWS UNBOUNDED PRECEDING) as running_total,
  LAG(sale_amount, 1) OVER (ORDER BY sale_date) as previous_day_sales,
  RANK() OVER (PARTITION BY MONTH(sale_date) ORDER BY sale_amount DESC) as monthly_rank,
  NTILE(4) OVER (ORDER BY sale_amount) as quartile
FROM daily_sales
WHERE YEAR(sale_date) = YEAR(CURRENT DATE)
ORDER BY sale_date;`,
          "description": "Demonstrates running totals, lag functions, ranking, and quartile analysis using window functions."
        }
      },
      "implementationNotes": "Window functions can be resource-intensive; consider appropriate indexing and query optimization.",
      "relatedFeatures": ["Performance Services", "Query Engine Enhancements"]
    },
    "System Monitoring Enhancements": {
      "description": "Enhanced system monitoring capabilities with real-time performance metrics",
      "impact": "Improved system observability and proactive performance management",
      "version": "IBM i 7.6",
      "technicalDetails": "New system monitoring views and functions providing real-time insights into system performance, resource utilization, and application behavior.",
      "useCases": ["Performance monitoring", "Capacity planning", "Troubleshooting", "Resource optimization"],
      "businessValue": "Enables proactive system management and optimization, reducing downtime and improving user experience.",
      "codeExamples": {
        "Real-time Performance Monitoring": {
          "title": "System Performance Dashboard Query",
          "code": `-- Real-time system performance monitoring
SELECT 
  CURRENT TIMESTAMP as snapshot_time,
  cpu_utilization,
  memory_utilization,
  disk_io_rate,
  active_jobs,
  response_time_avg
FROM TABLE(QSYS2.SYSTEM_PERFORMANCE_INFO())
UNION ALL
SELECT 
  CURRENT TIMESTAMP,
  AVG(cpu_time_used) as avg_cpu,
  AVG(memory_used) as avg_memory,
  COUNT(*) as job_count,
  AVG(elapsed_time) as avg_elapsed,
  MAX(elapsed_time) as max_elapsed
FROM TABLE(QSYS2.ACTIVE_JOB_INFO())
WHERE job_status = 'ACTIVE';`,
          "description": "Creates a comprehensive system performance snapshot combining multiple monitoring sources."
        },
        "Resource Trend Analysis": {
          "title": "Historical Resource Usage Trends",
          "code": `-- Analyze resource usage trends over time
WITH hourly_stats AS (
  SELECT 
    DATE_TRUNC('HOUR', collection_time) as hour_bucket,
    AVG(cpu_percent) as avg_cpu,
    AVG(memory_percent) as avg_memory,
    MAX(active_jobs) as peak_jobs
  FROM system_metrics_history
  WHERE collection_time >= CURRENT TIMESTAMP - 7 DAYS
  GROUP BY DATE_TRUNC('HOUR', collection_time)
)
SELECT 
  hour_bucket,
  avg_cpu,
  avg_memory,
  peak_jobs,
  LAG(avg_cpu) OVER (ORDER BY hour_bucket) as prev_cpu,
  (avg_cpu - LAG(avg_cpu) OVER (ORDER BY hour_bucket)) as cpu_change
FROM hourly_stats
ORDER BY hour_bucket DESC;`,
          "description": "Analyzes system resource trends over time to identify patterns and potential issues."
        }
      },
      "implementationNotes": "Regular monitoring queries should be optimized to minimize system impact. Consider automated alerting thresholds.",
      "relatedFeatures": ["Performance Services", "Work Management Services"]
    }
  },
  "sqlServices": {
    "Performance Services": {
      "description": "Real-time query monitoring and optimization capabilities",
      "serviceCount": 15,
      "keyServices": ["ACTIVE_QUERY_INFO", "QUERY_SUPERVISOR", "CONDENSED_INDEX_ADVICE", "HARVEST_INDEX_ADVICE"],
      "impact": "Proactive performance management and automatic optimization recommendations",
      "technicalDetails": "Real-time query monitoring, automated index recommendations, performance threshold management, and statistics collection for optimization.",
      "businessValue": "Proactive performance management and automatic optimization recommendations reduce DBA workload and improve system performance.",
      "codeExamples": {
        "Query Monitoring": {
          "title": "Real-time Query Monitoring",
          "code": `-- Monitor active queries in real-time
SELECT 
  job_name,
  statement_text,
  elapsed_time,
  cpu_time,
  estimated_processing_time
FROM TABLE(QSYS2.ACTIVE_QUERY_INFO())
WHERE elapsed_time > 30
ORDER BY elapsed_time DESC;

-- Query supervisor for historical analysis
SELECT 
  SUBSTR(statement_text, 1, 100) AS query_preview,
  number_executions,
  total_execution_time,
  average_execution_time
FROM QSYS2.QUERY_SUPERVISOR
WHERE average_execution_time > 5000
ORDER BY total_execution_time DESC
LIMIT 10;`,
          "description": "Monitor both active and historical query performance for optimization opportunities."
        },
        "Index Management": {
          "title": "Automated Index Management",
          "code": `-- Harvest index advice for optimization
CALL SYSTOOLS.HARVEST_INDEX_ADVICE();

-- Review index recommendations
SELECT 
  schema_name,
  table_name,
  advised_index_columns,
  times_advised,
  estimated_improvement
FROM QSYS2.CONDENSED_INDEX_ADVICE
WHERE times_advised > 10
ORDER BY estimated_improvement DESC;

-- Act on index advice
CALL SYSTOOLS.ACT_ON_INDEX_ADVICE(
  schema_name => 'SALES',
  table_name => 'ORDERS',
  action => 'CREATE_INDEX'
);`,
          "description": "Automated index recommendations and implementation for optimal performance."
        },
        "Performance Thresholds": {
          "title": "Performance Monitoring Setup",
          "code": `-- Add query performance threshold
CALL QSYS2.ADD_QUERY_THRESHOLD(
  threshold_name => 'LONG_RUNNING_QUERIES',
  threshold_type => 'ELAPSED_TIME',
  threshold_value => 60,
  action => 'LOG'
);

-- Reset table statistics for accurate analysis
CALL QSYS2.RESET_TABLE_INDEX_STATISTICS(
  schema_name => 'WAREHOUSE',
  table_name => 'SALES_FACT'
);`,
          "description": "Set up automated performance monitoring with customizable thresholds."
        }
      }
    },
    "Security Services": {
      "description": "Comprehensive security management through SQL interfaces",
      "serviceCount": 25,
      "keyServices": ["AUTHORITY_COLLECTION", "OBJECT_PRIVILEGES", "CERTIFICATE_INFO", "CHECK_PASSWORD"],
      "impact": "Centralized security management and automated compliance reporting",
      "technicalDetails": "Complete security management including authority collection for libraries, objects, IFS, and DLO. Certificate management, password validation, and privilege checking.",
      "businessValue": "Centralized security management through familiar SQL interfaces enables automated security policies and simplified compliance reporting.",
      "codeExamples": {
        "Authority Analysis": {
          "title": "Comprehensive Authority Analysis",
          "code": `-- Comprehensive authority collection for libraries
SELECT 
  user_name,
  library_name,
  object_authority,
  data_authority,
  check_success
FROM QSYS2.AUTHORITY_COLLECTION_LIBRARIES
WHERE library_name = 'PAYROLL'
  AND check_success = 'NO'
ORDER BY user_name;

-- IFS authority analysis
SELECT 
  user_name,
  pathname,
  dtl_req_auth,
  dtl_cur_auth,
  check_success
FROM QSYS2.AUTHORITY_COLLECTION_IFS
WHERE pathname LIKE '/sensitive/%'
ORDER BY user_name, pathname;`,
          "description": "Analyze user authorities across both library and IFS objects for security compliance."
        },
        "Certificate Management": {
          "title": "Certificate and Password Management",
          "code": `-- Monitor certificate expiration
SELECT 
  certificate_store,
  certificate_label,
  subject_common_name,
  valid_from,
  valid_to,
  DAYS_BETWEEN(CURRENT DATE, valid_to) AS days_until_expiration
FROM TABLE(QSYS2.CERTIFICATE_INFO('*SYSTEM'))
WHERE DAYS_BETWEEN(CURRENT DATE, valid_to) < 90
ORDER BY days_until_expiration;

-- Check user password compliance
SELECT 
  user_profile,
  password_level,
  password_expiration_date,
  days_until_expiration
FROM TABLE(QSYS2.CHECK_PASSWORD('*ALL'))
WHERE days_until_expiration < 30
ORDER BY days_until_expiration;`,
          "description": "Proactive certificate and password management for security compliance."
        },
        "Privilege Management": {
          "title": "Object Privilege Analysis",
          "code": `-- Check object privileges for specific users
SELECT 
  authorization_name,
  object_schema,
  object_name,
  object_authority,
  alter_privilege,
  execute_privilege
FROM TABLE(QSYS2.OBJECT_PRIVILEGES(
  object_schema => 'FINANCE',
  object_name => '*ALL'
))
WHERE authorization_name = 'ACCOUNTING_TEAM'
ORDER BY object_name;

-- Function usage analysis
SELECT 
  function_schema,
  function_name,
  authorization_name,
  privilege_type
FROM QSYS2.FUNCTION_USAGE
WHERE function_schema = 'SENSITIVE_FUNCTIONS'
ORDER BY function_name, authorization_name;`,
          "description": "Detailed privilege analysis for access control and compliance reporting."
        }
      }
    },
    "Storage Services": {
      "description": "Automated storage management and policy enforcement",
      "serviceCount": 18,
      "keyServices": ["USER_STORAGE", "ASP_INFO", "SYS_DISK_STAT", "DEVICE_LOCKING_POLICY"],
      "impact": "Proactive storage management and automated policy enforcement",
      "technicalDetails": "Comprehensive storage management including device locking policies, disk statistics, storage usage analysis, and ASP management through SQL.",
      "businessValue": "Automated storage policies and real-time storage monitoring reduce manual administration and improve storage utilization.",
      "codeExamples": {
        "Storage Analysis": {
          "title": "Storage Usage Analysis and Trends",
          "code": `-- Top storage consumers analysis
SELECT 
  authorization_name,
  SUM(storage_used) AS total_storage_gb,
  COUNT(*) AS object_count,
  AVG(storage_used) AS avg_object_size
FROM QSYS2.USER_STORAGE
WHERE authorization_name NOT LIKE 'Q%'
GROUP BY authorization_name
HAVING SUM(storage_used) > 1000000  -- More than 1GB
ORDER BY total_storage_gb DESC
LIMIT 20;

-- Storage growth trend analysis
WITH storage_history AS (
  SELECT 
    DATE(storage_timestamp) AS storage_date,
    SUM(storage_used) AS daily_total
  FROM QSYS2.USER_STORAGE
  WHERE storage_timestamp >= CURRENT DATE - 30 DAYS
  GROUP BY DATE(storage_timestamp)
)
SELECT 
  storage_date,
  daily_total,
  daily_total - LAG(daily_total) OVER (ORDER BY storage_date) AS daily_change
FROM storage_history
ORDER BY storage_date DESC;`,
          "description": "Comprehensive storage analysis including usage patterns and growth trends."
        },
        "ASP Management": {
          "title": "ASP and Disk Performance Monitoring",
          "code": `-- ASP utilization monitoring
SELECT 
  asp_number,
  asp_state,
  total_capacity_gb,
  available_space_gb,
  DECIMAL((total_capacity_gb - available_space_gb) * 100.0 / total_capacity_gb, 5, 2) AS utilization_pct
FROM QSYS2.ASP_INFO
WHERE asp_state = 'ACTIVE'
ORDER BY utilization_pct DESC;

-- Disk performance statistics
SELECT 
  resource_name,
  unit_number,
  read_operations,
  write_operations,
  read_time_ms,
  write_time_ms,
  DECIMAL(read_time_ms * 1.0 / NULLIF(read_operations, 0), 7, 2) AS avg_read_time
FROM TABLE(QSYS2.SYS_DISK_STAT())
ORDER BY avg_read_time DESC;`,
          "description": "Monitor ASP utilization and disk performance for capacity planning."
        },
        "Device Locking Policies": {
          "title": "Automated Device Security Policies",
          "code": `-- Create device locking policy
CALL QSYS2.CREATE_LOCKING_POLICY(
  policy_name => 'SECURITY_LOCKDOWN',
  policy_description => 'High security device locking policy'
);

-- Add devices to locking policy
CALL QSYS2.ADD_DEVICE_LOCKING_POLICY(
  policy_name => 'SECURITY_LOCKDOWN',
  device_type => 'OPTICAL',
  device_model => '*ALL',
  lock_action => 'PREVENT_ACCESS'
);

-- Review locking policies
SELECT 
  policy_name,
  device_type,
  device_model,
  lock_action,
  policy_status
FROM QSYS2.LOCKING_POLICY_INFO
ORDER BY policy_name, device_type;`,
          "description": "Implement automated device security policies for data protection."
        }
      }
    },
    "Work Management Services": {
      "description": "Complete system administration through SQL interfaces",
      "serviceCount": 35,
      "keyServices": ["ACTIVE_JOB_INFO", "SYSTEM_STATUS", "SUBSYSTEM_INFO", "MEMORY_POOL"],
      "impact": "Enables DevOps practices and Infrastructure as Code",
      "technicalDetails": "Comprehensive job and system management including job monitoring, subsystem control, system status tracking, memory pool management, and workload analysis.",
      "businessValue": "System administration through SQL enables DevOps practices, Infrastructure as Code, and automated monitoring solutions.",
      "codeExamples": {
        "Job Management": {
          "title": "Comprehensive Job Monitoring",
          "code": `-- Monitor active jobs by subsystem
SELECT 
  subsystem_name,
  COUNT(*) AS active_jobs,
  SUM(cpu_time) AS total_cpu_time,
  AVG(response_time) AS avg_response_time
FROM TABLE(QSYS2.ACTIVE_JOB_INFO())
WHERE job_status = 'ACTIVE'
GROUP BY subsystem_name
ORDER BY active_jobs DESC;

-- Long running job analysis
SELECT 
  job_name,
  user_name,
  job_type,
  elapsed_time,
  cpu_time,
  current_sql_statement
FROM TABLE(QSYS2.ACTIVE_JOB_INFO())
WHERE elapsed_time > 3600  -- More than 1 hour
ORDER BY elapsed_time DESC;`,
          "description": "Monitor job performance and identify resource-intensive operations."
        },
        "System Performance": {
          "title": "System Performance Monitoring",
          "code": `-- System status monitoring
SELECT 
  elapsed_time,
  cpu_utilization,
  jobs_in_system,
  temporary_storage,
  DECIMAL(cpu_utilization * 100.0 / elapsed_time, 5, 2) AS avg_cpu_pct
FROM TABLE(QSYS2.SYSTEM_STATUS());

-- Memory pool analysis
SELECT 
  pool_name,
  pool_size_kb,
  allocated_space_kb,
  DECIMAL((allocated_space_kb * 100.0) / pool_size_kb, 5, 2) AS utilization_pct
FROM TABLE(QSYS2.MEMORY_POOL())
ORDER BY utilization_pct DESC;`,
          "description": "Real-time system performance monitoring and memory pool analysis."
        },
        "Subsystem Management": {
          "title": "Automated Subsystem Management",
          "code": `-- Subsystem status and management
SELECT 
  sbsd_library,
  sbsd,
  status,
  current_active_jobs,
  maximum_active_jobs
FROM QSYS2.SUBSYSTEM_INFO
ORDER BY current_active_jobs DESC;

-- Start inactive critical subsystems
SELECT 
  sbsd_library,
  sbsd,
  QSYS2.QCMDEXC('QSYS/STRSBS SBSD(' || sbsd_library || '/' || sbsd || ')') AS start_result
FROM QSYS2.SUBSYSTEM_INFO
WHERE status = 'INACTIVE'
  AND sbsd IN ('PAYROLLSBS', 'BACKUPSBS');

-- End jobs safely
CALL SYSTOOLS.END_JOBS(
  job_name_filter => 'BATCH_CLEANUP%',
  end_option => 'CONTROLLED'
);`,
          "description": "Automated subsystem management for Infrastructure as Code practices."
        }
      }
    },
    "Communication Services": {
      "description": "Network infrastructure management through SQL",
      "serviceCount": 20,
      "keyServices": ["NETSTAT_INFO", "HTTP_SERVER_INFO", "ACTIVE_DB_CONNECTIONS", "DNS_LOOKUP"],
      "impact": "Integrated network and database operations management",
      "technicalDetails": "Network interface monitoring, connection tracking, HTTP server configuration, time server management, and DNS resolution through SQL interfaces.",
      "businessValue": "Network infrastructure management integrated with database operations enables automated monitoring and configuration management.",
      "codeExamples": {
        "Network Monitoring": {
          "title": "Network Interface and Connection Monitoring",
          "code": `-- Network interface statistics
SELECT 
  interface_name,
  interface_status,
  mtu_size,
  packets_sent,
  packets_received,
  errors_in,
  errors_out
FROM QSYS2.NETSTAT_INTERFACE_INFO
WHERE interface_status = 'ACTIVE'
ORDER BY packets_sent DESC;

-- Active network connections
SELECT 
  local_address,
  local_port,
  remote_address,
  remote_port,
  connection_state,
  protocol
FROM QSYS2.NETSTAT_INFO
WHERE connection_state = 'ESTABLISHED'
ORDER BY local_port;`,
          "description": "Monitor network interfaces and active connections for performance analysis."
        },
        "Database Connections": {
          "title": "Database Connection Management",
          "code": `-- Monitor database connections
SELECT 
  job_name,
  user_name,
  client_ip_address,
  connection_start_timestamp,
  TIMESTAMPDIFF(2, CURRENT TIMESTAMP - connection_start_timestamp) AS connection_minutes
FROM TABLE(QSYS2.ACTIVE_DB_CONNECTIONS())
ORDER BY connection_start_timestamp;

-- HTTP server configuration
SELECT 
  server_name,
  server_status,
  port,
  ssl_enabled,
  document_root
FROM QSYS2.HTTP_SERVER_INFO
WHERE server_status = 'STARTED'
ORDER BY server_name;`,
          "description": "Monitor database connections and HTTP server configurations."
        },
        "Network Utilities": {
          "title": "Network Utilities and Testing",
          "code": `-- DNS lookup and validation
SELECT 
  host_name,
  ip_address,
  address_type
FROM TABLE(QSYS2.DNS_LOOKUP('www.ibm.com'));

-- Network connectivity test
SELECT 
  sequence_number,
  round_trip_time,
  status
FROM TABLE(SYSTOOLS.PING(
  remote_address => '8.8.8.8',
  packet_count => 5
))
ORDER BY sequence_number;

-- Time server management
CALL QSYS2.ADD_TIME_SERVER(
  time_server_address => 'pool.ntp.org',
  time_server_type => 'NTP'
);`,
          "description": "Network testing and configuration utilities for infrastructure management."
        }
      }
    },
    "IFS Services": {
      "description": "Modern file system management integrated with database operations",
      "serviceCount": 12,
      "keyServices": ["IFS_OBJECT_STATISTICS", "IFS_OBJECT_PRIVILEGES", "IFS_PATH", "IFS_ACCESS"],
      "impact": "Unified data management across database and file system",
      "technicalDetails": "Complete IFS management including object statistics, security management, path parsing utilities, access checking, and file I/O operations.",
      "businessValue": "Integrated file system and database operations enable unified data management and simplified application development.",
      "codeExamples": {
        "File System Analysis": {
          "title": "Comprehensive IFS Analysis",
          "code": `-- Comprehensive IFS analysis
SELECT 
  pathname,
  object_type,
  data_size,
  object_owner,
  create_timestamp,
  data_change_timestamp
FROM TABLE(QSYS2.IFS_OBJECT_STATISTICS(
  start_pathname => '/applications',
  subtree_directories => 'YES'
))
WHERE data_size > 10000000  -- Files larger than 10MB
ORDER BY data_size DESC
LIMIT 50;`,
          "description": "Analyze IFS objects for storage management and cleanup opportunities."
        },
        "Path Utilities": {
          "title": "IFS Path Parsing and Management",
          "code": `-- Parse IFS path components
SELECT 
  pathname,
  SYSTOOLS.IFS_PATH(pathname, 'PATH_PREFIX') AS directory,
  SYSTOOLS.IFS_PATH(pathname, 'FILE_NAME') AS filename,
  SYSTOOLS.IFS_PATH(pathname, 'FILE_EXTENSION') AS extension,
  data_size
FROM TABLE(QSYS2.IFS_OBJECT_STATISTICS('/projects'))
WHERE SYSTOOLS.IFS_PATH(pathname, 'FILE_EXTENSION') IN ('sql', 'rpgle', 'clle')
ORDER BY data_change_timestamp DESC;

-- Find files by extension efficiently
SELECT 
  pathname,
  data_change_timestamp,
  data_size / 1024 AS size_kb
FROM TABLE(QSYS2.IFS_OBJECT_STATISTICS('/development'))
WHERE SYSTOOLS.IFS_PATH(pathname, 'FILE_EXTENSION') = 'log'
  AND data_change_timestamp >= CURRENT DATE - 7 DAYS
ORDER BY data_size DESC;`,
          "description": "Efficient file management using path parsing utilities."
        },
        "File Operations": {
          "title": "File Access and Content Operations",
          "code": `-- Check file access permissions
SELECT 
  pathname,
  read_access,
  write_access,
  execute_access
FROM (
  VALUES 
    ('/sensitive/payroll.dat'),
    ('/public/reports/summary.pdf'),
    ('/scripts/backup.sh')
) AS files(pathname),
TABLE(SYSTOOLS.IFS_ACCESS(
  pathname => files.pathname,
  read => 'YES',
  write => 'YES',
  execute => 'YES'
)) AS access;

-- Read file content (for small text files)
SELECT 
  line_number,
  line_data
FROM TABLE(QSYS2.IFS_READ(
  pathname => '/config/application.properties',
  maximum_line_length => 200
))
ORDER BY line_number;`,
          "description": "File access validation and content operations for application integration."
        }
      }
    },
    "Audit Services": {
      "description": "43 audit journal helper functions for compliance and security analysis",
      "serviceCount": 43,
      "keyServices": ["AUDIT_JOURNAL_*", "MANAGE_AUDIT_JOURNAL_DATAMART", "AUDIT_JOURNAL_DATAMART_INFO"],
      "impact": "Automated compliance reporting and security analysis",
      "technicalDetails": "Comprehensive audit journal analysis with 43 specialized helper functions covering all audit entry types. Data mart capabilities for historical analysis and reporting.",
      "businessValue": "Automated compliance reporting and security analysis with built-in audit trail processing eliminates custom audit analysis development.",
      "codeExamples": {
        "Comprehensive Audit Setup": {
          "title": "Complete Audit Data Mart Setup",
          "code": `-- Set up comprehensive audit data marts
-- Authority failures
CALL QSYS2.MANAGE_AUDIT_JOURNAL_DATAMART(
  journal_entry_type => 'AF',
  datamart_library => 'AUDIT_ANALYSIS',
  starting_timestamp => CURRENT DATE - 90 DAYS,
  ending_timestamp => CURRENT TIMESTAMP,
  datamart_action => 'CREATE'
);

-- Object access tracking
CALL QSYS2.MANAGE_AUDIT_JOURNAL_DATAMART(
  journal_entry_type => 'OR',
  datamart_library => 'AUDIT_ANALYSIS', 
  starting_timestamp => CURRENT DATE - 30 DAYS,
  ending_timestamp => CURRENT TIMESTAMP,
  datamart_action => 'CREATE'
);

-- Password events
CALL QSYS2.MANAGE_AUDIT_JOURNAL_DATAMART(
  journal_entry_type => 'PW',
  datamart_library => 'AUDIT_ANALYSIS',
  starting_timestamp => CURRENT DATE - 7 DAYS,
  ending_timestamp => CURRENT TIMESTAMP,
  datamart_action => 'CREATE'
);`,
          "description": "Comprehensive audit data mart setup for security analysis and compliance."
        },
        "Security Analysis": {
          "title": "Advanced Security Analysis",
          "code": `-- Failed login analysis
SELECT 
  DATE(entry_timestamp) AS failure_date,
  user_name,
  remote_address,
  violation_type,
  COUNT(*) AS failure_count
FROM audit_analysis.audit_journal_pw
WHERE violation_type IN ('L', 'T')  -- Login failures
  AND entry_timestamp >= CURRENT DATE - 30 DAYS
GROUP BY DATE(entry_timestamp), user_name, remote_address, violation_type
HAVING COUNT(*) >= 3
ORDER BY failure_date DESC, failure_count DESC;

-- Authority failure trends
WITH daily_auth_failures AS (
  SELECT 
    DATE(entry_timestamp) AS failure_date,
    object_name,
    COUNT(*) AS daily_failures
  FROM audit_analysis.audit_journal_af
  WHERE entry_timestamp >= CURRENT DATE - 60 DAYS
  GROUP BY DATE(entry_timestamp), object_name
)
SELECT 
  object_name,
  SUM(daily_failures) AS total_failures,
  AVG(daily_failures) AS avg_daily_failures,
  MAX(daily_failures) AS max_daily_failures
FROM daily_auth_failures
GROUP BY object_name
HAVING SUM(daily_failures) > 50
ORDER BY total_failures DESC;`,
          "description": "Advanced security analysis using audit data for threat detection."
        },
        "Compliance Reporting": {
          "title": "Comprehensive Compliance Reporting",
          "code": `-- Comprehensive access report for compliance
SELECT 
  'Object Access' AS audit_type,
  DATE(entry_timestamp) AS access_date,
  user_name,
  object_name,
  object_type,
  program_name,
  COUNT(*) AS access_count
FROM audit_analysis.audit_journal_or
WHERE object_name LIKE 'SENSITIVE%'
  AND entry_timestamp >= CURRENT DATE - 30 DAYS
GROUP BY DATE(entry_timestamp), user_name, object_name, object_type, program_name

UNION ALL

SELECT 
  'Authority Check' AS audit_type,
  DATE(entry_timestamp) AS access_date,
  user_name,
  object_name,
  object_type,
  program_name,
  COUNT(*) AS access_count
FROM audit_analysis.audit_journal_af
WHERE entry_timestamp >= CURRENT DATE - 30 DAYS
GROUP BY DATE(entry_timestamp), user_name, object_name, object_type, program_name

ORDER BY access_date DESC, audit_type, access_count DESC;`,
          "description": "Comprehensive compliance reporting combining multiple audit entry types."
        }
      }
    },
    "Data Integration Services": {
      "description": "REST API and data exchange services for modern integration patterns",
      "serviceCount": 12,
      "keyServices": ["HTTP_GET", "HTTP_POST", "HTTP_PUT", "HTTP_DELETE", "REST_CLIENT", "XML_PARSE", "CSV_IMPORT"],
      "impact": "Seamless integration with external systems and cloud services",
      "technicalDetails": "Built-in HTTP client functions, REST API capabilities, XML/JSON parsing, and data format conversion utilities for comprehensive data integration.",
      "businessValue": "Enables direct integration with web services, APIs, and cloud platforms without middleware, reducing integration complexity and costs.",
      "codeExamples": {
        "REST API Integration": {
          "title": "Consuming External REST APIs",
          "code": `-- Call external REST API and process JSON response
WITH api_response AS (
  SELECT SYSTOOLS.HTTP_GET(
    'https://api.example.com/customers',
    JSON_OBJECT('Authorization' VALUE 'Bearer ' || api_token)
  ) AS response_data
  FROM api_config WHERE service_name = 'customer_api'
)
SELECT 
  customer_id,
  customer_name,
  email,
  created_date
FROM api_response,
     JSON_TABLE(response_data, '$.customers[*]'
       COLUMNS(
         customer_id INTEGER PATH '$.id',
         customer_name VARCHAR(100) PATH '$.name',
         email VARCHAR(150) PATH '$.email',
         created_date DATE PATH '$.created_at'
       )
     ) AS customers;`,
          "description": "Demonstrates calling external REST APIs and processing JSON responses directly in SQL."
        },
        "Data Export via API": {
          "title": "Posting Data to External Systems",
          "code": `-- Export order data to external fulfillment system
SELECT 
  order_id,
  SYSTOOLS.HTTP_POST(
    'https://fulfillment.example.com/orders',
    JSON_OBJECT(
      'order_id' VALUE order_id,
      'customer_id' VALUE customer_id,
      'items' VALUE JSON_ARRAY(
        SELECT JSON_OBJECT(
          'product_id' VALUE product_id,
          'quantity' VALUE quantity,
          'price' VALUE unit_price
        )
        FROM order_items oi 
        WHERE oi.order_id = o.order_id
      ),
      'total_amount' VALUE total_amount
    ),
    JSON_OBJECT('Content-Type' VALUE 'application/json')
  ) AS api_response
FROM orders o
WHERE status = 'ready_to_ship'
  AND export_status IS NULL;`,
          "description": "Shows how to export complex order data to external systems via REST APIs."
        },
        "XML Data Processing": {
          "title": "Processing XML Data Feeds",
          "code": `-- Process XML data from external supplier feed
WITH xml_data AS (
  SELECT XMLPARSE(CONTENT supplier_feed_xml) AS parsed_xml
  FROM supplier_data_feeds 
  WHERE feed_date = CURRENT DATE
)
SELECT 
  XMLCAST(
    XMLQUERY('$x/products/product/@id' 
    PASSING parsed_xml AS "x") 
    AS INTEGER
  ) AS product_id,
  XMLCAST(
    XMLQUERY('$x/products/product/name/text()' 
    PASSING parsed_xml AS "x") 
    AS VARCHAR(100)
  ) AS product_name,
  XMLCAST(
    XMLQUERY('$x/products/product/price/text()' 
    PASSING parsed_xml AS "x") 
    AS DECIMAL(10,2)
  ) AS unit_price
FROM xml_data;`,
          "description": "Demonstrates parsing and extracting data from XML feeds using SQL/XML functions."
        }
      }
    }
  }
};

// Application state
let currentView = 'dashboard';
let currentCategory = null;
let currentFeature = null;
let exploredFeatures = new Set();
let bookmarkedFeatures = new Set();
let breadcrumbs = [];
let searchHistory = [];

// DOM elements 
let dashboard, categoryView, featureDetail, searchResults, breadcrumb, breadcrumbItems;
let codeExamplesView, allUpdatesView, codeExamplesList, allUpdatesList;
let bookmarksListEl, bookmarksSectionEl;
let progressFill, progressStats, progressContent, searchInput, versionFilter, toast;

// Load state from localStorage if available
function loadState() {
  try {
    const savedExplored = localStorage.getItem('ibm-i-explored');
    const savedBookmarks = localStorage.getItem('ibm-i-bookmarks');
    
    if (savedExplored) {
      exploredFeatures = new Set(JSON.parse(savedExplored));
    }
    
    if (savedBookmarks) {
      bookmarkedFeatures = new Set(JSON.parse(savedBookmarks));
    }
  } catch (error) {
    console.warn('Could not load saved state:', error);
  }
}

// Save state to localStorage
function saveState() {
  try {
    localStorage.setItem('ibm-i-explored', JSON.stringify([...exploredFeatures]));
    localStorage.setItem('ibm-i-bookmarks', JSON.stringify([...bookmarkedFeatures]));
  } catch (error) {
    console.warn('Could not save state:', error);
  }
}

// Initialize DOM elements
function initializeElements() {
  dashboard = document.getElementById('dashboard');
  categoryView = document.getElementById('categoryView');
  featureDetail = document.getElementById('featureDetail');
  searchResults = document.getElementById('searchResults');
  codeExamplesView = document.getElementById('codeExamples');
  allUpdatesView = document.getElementById('allUpdates');
  breadcrumb = document.getElementById('breadcrumb');
  breadcrumbItems = document.getElementById('breadcrumbItems');
  progressFill = document.getElementById('progressFill');
  progressStats = document.getElementById('progressStats');
  progressContent = document.getElementById('progressContent');
  searchInput = document.getElementById('searchInput');
  versionFilter = document.getElementById('versionFilter');
  toast = document.getElementById('toast');
  codeExamplesList = document.getElementById('codeExamplesList');
  allUpdatesList = document.getElementById('allUpdatesList');
  bookmarksListEl = document.getElementById('bookmarksList');
  bookmarksSectionEl = document.getElementById('bookmarksSection');
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  initializeElements();
  loadState();
  setupEventListeners();
  updateProgressIndicator();
  updateBookmarksList();
  showView('dashboard');
  
  // Initialize Prism.js
  if (typeof Prism !== 'undefined') {
    Prism.highlightAll();
  }
  // Initialize theme from saved preference
  initTheme();
});

// Event listeners - Fixed version
function setupEventListeners() {
  // Category card clicks - Fixed with proper event delegation
  document.addEventListener('click', function(e) {
    const categoryCard = e.target.closest('.category-card[data-category]');
    if (categoryCard) {
      const category = categoryCard.dataset.category;
      showCategoryView(category);
    }
  });

  // Quick access links - Fixed event delegation
  document.addEventListener('click', function(e) {
    const quickLink = e.target.closest('.quick-link');
    if (quickLink) {
      const text = quickLink.textContent.toLowerCase();
      if (text.includes('core db2')) {
        showCategoryView('core');
      } else if (text.includes('sql services')) {
        showCategoryView('services');
      } else if (text.includes('uuid')) {
        performSearch('uuid');
      } else if (text.includes('security')) {
        performSearch('security');
      } else if (text.includes('audit')) {
        performSearch('audit');
      }
    }
  });

  // Back navigation - Fixed with null checks
  const backToDashboard = document.getElementById('backToDashboard');
  const backToCategory = document.getElementById('backToCategory');
  const backFromSearch = document.getElementById('backFromSearch');
  const backFromCodeExamples = document.getElementById('backFromCodeExamples');
  const backFromAllUpdates = document.getElementById('backFromAllUpdates');
  
  if (backToDashboard) {
    backToDashboard.addEventListener('click', () => showView('dashboard'));
  }
  if (backToCategory) {
    backToCategory.addEventListener('click', () => showCategoryView(currentCategory));
  }
  if (backFromSearch) {
    backFromSearch.addEventListener('click', () => showView('dashboard'));
  }
  if (backFromCodeExamples) {
    backFromCodeExamples.addEventListener('click', () => showView('dashboard'));
  }
  if (backFromAllUpdates) {
    backFromAllUpdates.addEventListener('click', () => showView('dashboard'));
  }

  // Search functionality
  const searchBtn = document.getElementById('searchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => performSearch());
  }

  // Header navigation buttons
  const codeExamplesBtn = document.getElementById('codeExamplesBtn');
  if (codeExamplesBtn) {
    codeExamplesBtn.addEventListener('click', () => showCodeExamplesView());
  }
  const viewAllBtn = document.getElementById('viewAllBtn');
  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => showAllUpdatesView());
  }
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }
  
  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
  }

  // Version filter
  if (versionFilter) {
    versionFilter.addEventListener('change', applyFilters);
  }

  // Progress indicator toggle
  const progressToggle = document.getElementById('progressToggle');
  // Progress indicator removed

  // Global click handlers for dynamic content
  document.addEventListener('click', function(e) {
    // Bookmark feature
    if (e.target.closest('#bookmarkFeature')) {
      toggleBookmark();
    }
    
    // Copy to clipboard functionality
    if (e.target.classList.contains('copy-btn')) {
      const codeBlock = e.target.closest('.code-example').querySelector('code');
      if (codeBlock) {
        copyToClipboard(codeBlock.textContent);
      }
    }
    
    // Expand/collapse code examples
    if (e.target.classList.contains('expand-btn')) {
      const codeExample = e.target.closest('.code-example');
      if (codeExample) {
        const pre = codeExample.querySelector('pre');
        const isExpanded = pre.style.maxHeight === 'none';
        
        pre.style.maxHeight = isExpanded ? '200px' : 'none';
        pre.style.overflow = isExpanded ? 'hidden' : 'auto';
        e.target.textContent = isExpanded ? 'Expand' : 'Collapse';
      }
    }
    
    // Feature card clicks
    const featureCard = e.target.closest('.feature-card');
    // Avoid intercepting snippet cards and explicit navigation buttons
    if (featureCard && !e.target.closest('button') && !featureCard.hasAttribute('data-is-snippet-card')) {
      const titleElement = featureCard.querySelector('.feature-title');
      if (titleElement) {
        const featureName = titleElement.textContent;
        const category = featureCard.querySelector('.version-badge') ? 'core' : 'services';
        showFeatureDetail(featureName, category);
      }
    }
    
    // Learn more button clicks
    if (e.target.classList.contains('learn-more-btn')) {
      const card = e.target.closest('.feature-card');
      if (card) {
        const titleElement = card.querySelector('.feature-title');
        if (titleElement) {
          const featureName = titleElement.textContent;
          const category = card.querySelector('.version-badge') ? 'core' : 'services';
          // If this is a snippet card, we rely on its own button handler
          if (!card.hasAttribute('data-is-snippet-card')) {
            showFeatureDetail(featureName, category);
          }
        }
      }
    }
    
    // Bookmark item clicks
    if (e.target.classList.contains('bookmark-item')) {
      const featureName = e.target.textContent;
      const category = appData.coreEnhancements[featureName] ? 'core' : 'services';
      showFeatureDetail(featureName, category);
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (currentView === 'featureDetail') {
        showCategoryView(currentCategory);
      } else if (currentView === 'categoryView' || currentView === 'searchResults') {
        showView('dashboard');
      }
    }
    
    // Search shortcut
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
      }
    }
  });
}

// View management - Fixed with proper element checks
function showView(viewName) {
  // Hide all views
  if (dashboard) dashboard.style.display = 'none';
  if (categoryView) categoryView.style.display = 'none';
  if (featureDetail) featureDetail.style.display = 'none';
  if (searchResults) searchResults.style.display = 'none';
  if (codeExamplesView) codeExamplesView.style.display = 'none';
  if (allUpdatesView) allUpdatesView.style.display = 'none';
  if (bookmarksSectionEl) bookmarksSectionEl.style.display = 'none';
  
  // Show selected view
  currentView = viewName;
  const targetView = document.getElementById(viewName);
  if (targetView) {
    targetView.style.display = 'block';
    
    // Add animation
    targetView.classList.add('fade-in');
    setTimeout(() => {
      targetView.classList.remove('fade-in');
    }, 300);
  }
  
  // Update breadcrumbs
  updateBreadcrumbs();
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showCategoryView(category) {
  currentCategory = category;
  const categoryTitle = document.getElementById('categoryTitle');
  const categoryDescription = document.getElementById('categoryDescription');
  const featuresList = document.getElementById('featuresList');
  
  if (categoryTitle && categoryDescription && featuresList) {
    if (category === 'core') {
      categoryTitle.textContent = 'Core Db2 Enhancements';
      categoryDescription.textContent = 'Revolutionary database engine improvements with comprehensive code examples and implementation guides.';
      renderCoreEnhancements(featuresList);
    } else if (category === 'services') {
      categoryTitle.textContent = 'SQL Services';
      categoryDescription.textContent = 'Comprehensive SQL-based services for system management with detailed examples and best practices.';
      renderSQLServices(featuresList);
    }
  }
  
  showView('categoryView');
}

function showFeatureDetail(featureName, category) {
  currentFeature = featureName;
  exploredFeatures.add(featureName);
  saveState();
  updateProgressIndicator();
  
  const featureContent = document.getElementById('featureContent');
  if (featureContent) {
    const data = category === 'core' ? appData.coreEnhancements[featureName] : appData.sqlServices[featureName];
    
    if (data) {
      featureContent.innerHTML = renderFeatureDetail(featureName, data, category);
      
      // Update bookmark button state
      updateBookmarkButton();
      
      // Highlight code after rendering
      setTimeout(() => {
        if (typeof Prism !== 'undefined') {
          Prism.highlightAll();
        }
      }, 100);
    }
  }
  
  showView('featureDetail');
}

// New views
function showCodeExamplesView() {
  if (codeExamplesList) {
    renderCodeExamplesIndex(codeExamplesList);
  }
  showView('codeExamples');
}

function showAllUpdatesView() {
  if (!allUpdatesList) {
    showView('dashboard');
    return;
  }
  allUpdatesList.innerHTML = '';
  // Core enhancements
  Object.entries(appData.coreEnhancements).forEach(([name, feature]) => {
    const card = createFeatureCard(name, feature, 'core');
    allUpdatesList.appendChild(card);
  });
  // SQL services
  Object.entries(appData.sqlServices).forEach(([name, service]) => {
    const card = createServiceCard(name, service);
    allUpdatesList.appendChild(card);
  });
  showView('allUpdates');
}

// Rendering functions
function renderCoreEnhancements(container) {
  if (!container) return;
  
  container.innerHTML = '';
  
  Object.entries(appData.coreEnhancements).forEach(([name, feature]) => {
    if (matchesFilters(feature)) {
      const card = createFeatureCard(name, feature, 'core');
      container.appendChild(card);
    }
  });
}

function renderSQLServices(container) {
  if (!container) return;
  
  container.innerHTML = '';
  
  Object.entries(appData.sqlServices).forEach(([name, service]) => {
    const card = createServiceCard(name, service);
    container.appendChild(card);
  });
}

function createFeatureCard(name, feature, category) {
  const card = document.createElement('div');
  card.className = 'feature-card';
  
  const codeExampleCount = feature.codeExamples ? Object.keys(feature.codeExamples).length : 0;
  
  card.innerHTML = `
    <div class="feature-header">
      <h3 class="feature-title">${name}</h3>
      <span class="version-badge">${feature.version}</span>
    </div>
    <p class="feature-description">${feature.description}</p>
    <div class="feature-impact">
      <div class="impact-label">Business Impact</div>
      <div class="impact-text">${feature.impact}</div>
    </div>
    ${codeExampleCount > 0 ? `
      <div class="code-info">
        <span class="code-count">📝 ${codeExampleCount} code examples</span>
      </div>
    ` : ''}
    <div class="feature-actions">
      <button class="learn-more-btn">Explore with Code Examples</button>
      <span class="status ${exploredFeatures.has(name) ? 'status--success' : 'status--info'}">
        ${exploredFeatures.has(name) ? '✓ Explored' : '🆕 New'}
      </span>
    </div>
  `;
  
  return card;
}

function createServiceCard(name, service) {
  const card = document.createElement('div');
  card.className = 'feature-card';
  
  const codeExampleCount = service.codeExamples ? Object.keys(service.codeExamples).length : 0;
  
  card.innerHTML = `
    <div class="feature-header">
      <h3 class="feature-title">${name}</h3>
      <span class="service-count">${service.serviceCount} Services</span>
    </div>
    <p class="feature-description">${service.description}</p>
    <div class="feature-impact">
      <div class="impact-label">Business Impact</div>
      <div class="impact-text">${service.impact}</div>
    </div>
    ${service.keyServices ? `
      <div class="key-services">
        <div class="key-services-title">Key Services:</div>
        <div class="services-list">
          ${service.keyServices.slice(0, 4).map(s => `<span class="service-tag">${s}</span>`).join('')}
          ${service.keyServices.length > 4 ? `<span class="service-tag">+${service.keyServices.length - 4} more</span>` : ''}
        </div>
      </div>
    ` : ''}
    ${codeExampleCount > 0 ? `
      <div class="code-info">
        <span class="code-count">📝 ${codeExampleCount} code examples</span>
      </div>
    ` : ''}
    <div class="feature-actions">
      <button class="learn-more-btn">Explore Services & Examples</button>
      <span class="status ${exploredFeatures.has(name) ? 'status--success' : 'status--info'}">
        ${exploredFeatures.has(name) ? '✓ Explored' : '🆕 New'}
      </span>
    </div>
  `;
  
  return card;
}

function renderFeatureDetail(name, data, category) {
  const codeExamplesHtml = data.codeExamples ? renderCodeExamples(name, data.codeExamples, category) : '';
  
  return `
    <div class="detail-title">${name}</div>
    ${data.version ? `<span class="detail-version">${data.version}</span>` : ''}
    
    <div class="detail-section">
      <h3 class="section-title">Overview</h3>
      <p>${data.description}</p>
    </div>
    
    <div class="detail-section">
      <h3 class="section-title">Technical Details</h3>
      <p>${data.technicalDetails}</p>
    </div>
    
    <div class="detail-section">
      <h3 class="section-title">Business Value</h3>
      <p>${data.businessValue}</p>
    </div>
    
    ${data.useCases ? `
      <div class="detail-section">
        <h3 class="section-title">Use Cases</h3>
        <ul class="detail-list">
          ${data.useCases.map(useCase => `<li>${useCase}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
    
    ${data.keyServices ? `
      <div class="detail-section">
        <h3 class="section-title">Key Services (${data.serviceCount} total)</h3>
        <ul class="detail-list">
          ${data.keyServices.map(service => `<li>${service}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
    
    ${codeExamplesHtml}
    
    ${data.implementationNotes ? `
      <div class="detail-section">
        <h3 class="section-title">Implementation Notes</h3>
        <p>${data.implementationNotes}</p>
      </div>
    ` : ''}
    
    ${data.relatedFeatures ? `
      <div class="detail-section">
        <h3 class="section-title">Related Features</h3>
        <ul class="detail-list">
          ${data.relatedFeatures.map(feature => `<li>${feature}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
    
    <div class="detail-section">
      <h3 class="section-title">Impact Statement</h3>
      <div class="feature-impact">
        <div class="impact-text">${data.impact}</div>
      </div>
    </div>
  `;
}

function renderCodeExamples(featureName, codeExamples, category) {
  if (!codeExamples || Object.keys(codeExamples).length === 0) {
    return '';
  }
  
  const examplesHtml = Object.entries(codeExamples).map(([key, example]) => {
    const code = typeof example === 'string' ? example : example.code;
    const title = typeof example === 'object' ? example.title : key;
    const description = typeof example === 'object' ? example.description : '';
    const anchorId = getExampleAnchorId(category, featureName, key);
    
    return `
      <div class="code-example" id="${anchorId}">
        <div class="code-example-header">
          <h4 class="code-example-title">${title}</h4>
          <div class="code-example-actions">
            <button class="copy-btn" title="Copy to clipboard">📋 Copy</button>
            <button class="expand-btn" title="Expand/Collapse">⚡ Expand</button>
          </div>
        </div>
        ${description ? `<div class="code-description">${description}</div>` : ''}
        <pre class="line-numbers" style="max-height: 200px; overflow: hidden;"><code class="language-sql">${escapeHtml(code)}</code></pre>
      </div>
    `;
  }).join('');
  
  return `
    <div class="detail-section">
      <h3 class="code-examples-title">Code Examples</h3>
      <div class="code-examples">
        ${examplesHtml}
      </div>
    </div>
  `;
}

// Build a consolidated list of code examples across all features/services
function renderCodeExamplesIndex(container) {
  container.innerHTML = '';
  const buildCard = (category, featureName, exampleKey, example) => {
    const title = typeof example === 'object' ? (example.title || exampleKey) : exampleKey;
    const description = typeof example === 'object' ? (example.description || '') : '';
    const anchorId = getExampleAnchorId(category, featureName, exampleKey);
    const card = document.createElement('div');
    card.className = 'feature-card';
    card.setAttribute('data-is-snippet-card', 'true');
    card.innerHTML = `
      <div class="feature-header">
        <h3 class="feature-title">${title}</h3>
        <span class="service-count">${category === 'core' ? 'Core' : 'Service'}</span>
      </div>
      <p class="feature-description">${description}</p>
      <div class="feature-impact">
        <div class="impact-label">From</div>
        <div class="impact-text">${featureName}</div>
      </div>
      <div class="feature-actions">
        <button class="learn-more-btn" data-jump-category="${category}" data-jump-feature="${featureName}" data-jump-example="${exampleKey}">Open in Context</button>
        <span class="status status--info">Snippet</span>
      </div>
    `;
    return card;
  };

  // Core
  Object.entries(appData.coreEnhancements).forEach(([featureName, feature]) => {
    if (!feature.codeExamples) return;
    Object.entries(feature.codeExamples).forEach(([exampleKey, example]) => {
      container.appendChild(buildCard('core', featureName, exampleKey, example));
    });
  });
  // Services
  Object.entries(appData.sqlServices).forEach(([serviceName, service]) => {
    if (!service.codeExamples) return;
    Object.entries(service.codeExamples).forEach(([exampleKey, example]) => {
      container.appendChild(buildCard('services', serviceName, exampleKey, example));
    });
  });

  // Delegate clicks for Open in Context
  container.addEventListener('click', function(e) {
    const btn = e.target.closest('[data-jump-category]');
    if (!btn) return;
    const category = btn.getAttribute('data-jump-category');
    const featureName = btn.getAttribute('data-jump-feature');
    const exampleKey = btn.getAttribute('data-jump-example');
    navigateToExample(category, featureName, exampleKey);
  });
}

function navigateToExample(category, featureName, exampleKey) {
  showFeatureDetail(featureName, category);
  const anchorId = getExampleAnchorId(category, featureName, exampleKey);
  // Scroll after render
  setTimeout(() => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('slide-in-up');
      setTimeout(() => el.classList.remove('slide-in-up'), 600);
    }
  }, 120);
}

function getExampleAnchorId(category, featureName, exampleKey) {
  return `ex-${slugify(category)}-${slugify(featureName)}-${slugify(exampleKey)}`;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Search functionality
function performSearch(query) {
  const searchQuery = query || (searchInput ? searchInput.value.trim().toLowerCase() : '');
  if (!searchQuery) return;
  
  // Add to search history
  if (!searchHistory.includes(searchQuery)) {
    searchHistory.unshift(searchQuery);
    searchHistory = searchHistory.slice(0, 10); // Keep last 10 searches
  }
  
  const results = [];
  
  // Search core enhancements
  Object.entries(appData.coreEnhancements).forEach(([name, feature]) => {
    if (searchMatches(searchQuery, name, feature)) {
      results.push({ name, data: feature, category: 'core', type: 'Core Enhancement' });
    }
  });
  
  // Search SQL services
  Object.entries(appData.sqlServices).forEach(([name, service]) => {
    if (searchMatches(searchQuery, name, service)) {
      results.push({ name, data: service, category: 'services', type: 'SQL Service' });
    }
  });
  
  renderSearchResults(results, searchQuery);
  showView('searchResults');
}

function searchMatches(query, name, data) {
  const searchText = [
    name,
    data.description,
    data.impact,
    data.technicalDetails,
    data.businessValue,
    ...(data.useCases || []),
    ...(data.keyServices || []),
    // Include code examples in search
    ...(data.codeExamples ? Object.values(data.codeExamples).map(ex => 
      typeof ex === 'string' ? ex : (ex.code + ' ' + (ex.title || '') + ' ' + (ex.description || ''))
    ) : [])
  ].join(' ').toLowerCase();
  
  return searchText.includes(query);
}

function renderSearchResults(results, query) {
  const container = document.getElementById('searchResultsList');
  const title = document.getElementById('searchTitle');
  const description = document.getElementById('searchDescription');
  
  if (title) title.textContent = `Search Results for "${query}"`;
  if (description) description.textContent = `Found ${results.length} features and services matching your search.`;
  
  if (!container) return;
  
  if (results.length === 0) {
    container.innerHTML = `
      <div class="no-results">
        <h3>No results found for "${query}"</h3>
        <p>Try searching for terms like:</p>
        <ul>
          <li><strong>Features:</strong> "parallel processing", "uuid", "security", "audit"</li>
          <li><strong>SQL Services:</strong> "performance", "storage", "communication", "ifs"</li>
          <li><strong>Functions:</strong> "generate_uuid", "check_totp", "verify_name"</li>
          <li><strong>Code Examples:</strong> "final table", "update", "select", "create"</li>
        </ul>
      </div>
    `;
    return;
  }
  
  container.innerHTML = '';
  results.forEach(result => {
    const card = result.category === 'core' 
      ? createFeatureCard(result.name, result.data, result.category)
      : createServiceCard(result.name, result.data);
    
    // Add type indicator
    const typeIndicator = document.createElement('div');
    typeIndicator.className = 'type-indicator';
    typeIndicator.textContent = result.type;
    const header = card.querySelector('.feature-header');
    if (header) {
      header.appendChild(typeIndicator);
    }
    
    container.appendChild(card);
  });
}

// Filter functionality
function matchesFilters(feature) {
  const versionFilterValue = versionFilter ? versionFilter.value : '';
  
  if (versionFilterValue && feature.version) {
    return feature.version.includes(versionFilterValue);
  }
  
  return true;
}

function applyFilters() {
  if (currentView === 'categoryView') {
    showCategoryView(currentCategory);
  }
}

// Bookmark functionality
function toggleBookmark() {
  if (!currentFeature) return;
  
  if (bookmarkedFeatures.has(currentFeature)) {
    bookmarkedFeatures.delete(currentFeature);
    showToast('Bookmark removed', 'info');
  } else {
    bookmarkedFeatures.add(currentFeature);
    showToast('Feature bookmarked!', 'success');
  }
  
  saveState();
  updateBookmarkButton();
  updateBookmarksList();
}

function updateBookmarkButton() {
  const bookmarkBtn = document.getElementById('bookmarkFeature');
  if (!bookmarkBtn || !currentFeature) return;
  
  const isBookmarked = bookmarkedFeatures.has(currentFeature);
  bookmarkBtn.classList.toggle('bookmarked', isBookmarked);
  
  const bookmarkText = bookmarkBtn.querySelector('.bookmark-text');
  if (bookmarkText) {
    bookmarkText.textContent = isBookmarked ? 'Bookmarked' : 'Bookmark';
  }
}

function updateBookmarksList() {
  const bookmarksList = document.getElementById('bookmarksList');
  const bookmarksSection = document.getElementById('bookmarksSection');
  
  if (!bookmarksList || !bookmarksSection) return;
  
  if (bookmarkedFeatures.size === 0) {
    bookmarksSection.style.display = 'none';
    return;
  }
  
  bookmarksSection.style.display = 'block';
  bookmarksList.innerHTML = '';
  
  [...bookmarkedFeatures].forEach(featureName => {
    const bookmarkItem = document.createElement('div');
    bookmarkItem.className = 'bookmark-item';
    bookmarkItem.textContent = featureName;
    bookmarksList.appendChild(bookmarkItem);
  });
}

// Breadcrumb management - Fixed with proper event handling
function updateBreadcrumbs() {
  breadcrumbs = ['Dashboard'];
  
  if (currentView === 'categoryView') {
    breadcrumbs.push(currentCategory === 'core' ? 'Core Db2 Enhancements' : 'SQL Services');
  } else if (currentView === 'featureDetail') {
    breadcrumbs.push(currentCategory === 'core' ? 'Core Db2 Enhancements' : 'SQL Services');
    breadcrumbs.push(currentFeature);
  } else if (currentView === 'searchResults') {
    breadcrumbs.push('Search Results');
  }
  
  if (!breadcrumb || !breadcrumbItems) return;
  
  if (breadcrumbs.length > 1) {
    breadcrumb.style.display = 'block';
    breadcrumbItems.innerHTML = breadcrumbs.map((item, index) => {
      if (index === breadcrumbs.length - 1) {
        return `<span class="breadcrumb-item current">${item}</span>`;
      } else {
        return `<span class="breadcrumb-item" data-level="${index}">${item}</span><span class="breadcrumb-separator">›</span>`;
      }
    }).join('');
    
    // Add click handlers for breadcrumb navigation - Fixed
    breadcrumbItems.querySelectorAll('.breadcrumb-item[data-level]').forEach(item => {
      item.addEventListener('click', function() {
        const level = parseInt(this.dataset.level);
        if (level === 0) {
          showView('dashboard');
        } else if (level === 1 && currentView === 'featureDetail') {
          showCategoryView(currentCategory);
        }
      });
    });
  } else {
    breadcrumb.style.display = 'none';
  }
}

// Progress tracking
function updateProgressIndicator() {
  // Progress indicator removed; keep explored count persisted for potential future use.
}

// Utility functions
function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Code copied to clipboard!', 'success');
    }).catch(err => {
      console.error('Failed to copy: ', err);
      showToast('Failed to copy code', 'error');
    });
  } else {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showToast('Code copied to clipboard!', 'success');
    } catch (err) {
      showToast('Failed to copy code', 'error');
    }
    document.body.removeChild(textArea);
  }
}

function showToast(message, type = 'success') {
  if (!toast) return;
  
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Theme handling
function initTheme() {
  try {
    const saved = localStorage.getItem('ibm-i-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-color-scheme', theme);
  } catch (_) {}
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-color-scheme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-color-scheme', next);
  try {
    localStorage.setItem('ibm-i-theme', next);
  } catch (_) {}
}

// Export for global access - Fixed
window.showCategoryView = showCategoryView;
window.performSearch = performSearch;