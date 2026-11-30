import {
  ColumnSummary,
  DatasetOverview,
  MLRecommendation,
  NumericStats,
  CategoricalStats,
  BooleanStats
} from '../types/dataset';

export function generateMLRecommendations(
  overview: DatasetOverview,
  columnSummaries: Record<string, ColumnSummary>
): MLRecommendation[] {
  const recommendations: MLRecommendation[] = [];
  let recIdCounter = 1;

  const nextId = () => `rec-${recIdCounter++}`;

  // 1. DUPLICATE ROWS CHECK
  if (overview.duplicateRowCount > 0) {
    recommendations.push({
      id: nextId(),
      category: 'duplicates',
      severity: overview.duplicateRowPct > 10 ? 'critical' : 'warning',
      title: `Remove ${overview.duplicateRowCount} Duplicate Rows`,
      description: `Found ${overview.duplicateRowCount} exact duplicate rows (${overview.duplicateRowPct}% of the dataset).`,
      rationale:
        'Duplicate observations artificially amplify weights, cause data leakage between train/test splits, and lead to overconfident, biased model evaluations.',
      suggestedAction:
        'De-duplicate the dataset before model training or feature engineering.',
      codeSnippet: `df = df.drop_duplicates()`
    });
  }

  // 2. CONSTANT / ZERO-VARIANCE COLUMNS
  const constantCols: string[] = [];
  for (const [colName, summary] of Object.entries(columnSummaries)) {
    if (summary.isConstant) {
      constantCols.push(colName);
    }
  }

  if (constantCols.length > 0) {
    recommendations.push({
      id: nextId(),
      category: 'constant',
      severity: 'critical',
      title: `Drop ${constantCols.length} Zero-Variance / Constant Column(s)`,
      description: `Columns [${constantCols.join(', ')}] contain identical values across all non-null entries or are completely empty.`,
      rationale:
        'Features with zero variance convey zero informational entropy and cannot aid model discrimination, while consuming memory and compute.',
      suggestedAction: `Drop constant columns using VarianceThreshold(threshold=0) or manual drop.`,
      codeSnippet: `df = df.drop(columns=${JSON.stringify(constantCols)})`
    });
  }

  // 3. MISSING NUMERICAL VALUES
  const numericWithMissing: { col: string; stats: NumericStats }[] = [];
  for (const [colName, summary] of Object.entries(columnSummaries)) {
    if (summary.inferredType === 'numeric' && summary.hasMissing) {
      numericWithMissing.push({ col: colName, stats: summary.stats as NumericStats });
    }
  }

  if (numericWithMissing.length > 0) {
    for (const item of numericWithMissing) {
      const hasOutliers = item.stats.outliersCount > 0;
      const strategy = hasOutliers ? 'Median Imputation' : 'Mean / Median Imputation';
      const severity = item.stats.missingPct > 40 ? 'critical' : item.stats.missingPct > 10 ? 'warning' : 'info';

      recommendations.push({
        id: nextId(),
        category: 'missing',
        severity,
        column: item.col,
        title: `Impute Missing Values in Numeric Column "${item.col}"`,
        description: `"${item.col}" has ${item.stats.missingCount} missing values (${item.stats.missingPct}%).`,
        rationale: hasOutliers
          ? `Because "${item.col}" contains ${item.stats.outliersCount} extreme outliers, Median Imputation is heavily recommended over Mean Imputation to avoid distorting the distribution.`
          : `Most ML algorithms (e.g. SVM, Logistic Regression, Linear Models, Neural Nets) do not accept NaN values. Imputing with the column median or mean preserves sample size.`,
        suggestedAction: item.stats.missingPct > 50
          ? `High missing rate (${item.stats.missingPct}%). Consider either dropping this feature or imputing with an explicit missing indicator mask.`
          : `Use ${strategy} or IterativeImputer.`,
        codeSnippet: `from sklearn.impute import SimpleImputer\nimputer = SimpleImputer(strategy='${hasOutliers ? 'median' : 'mean'}')\ndf['${item.col}'] = imputer.fit_transform(df[['${item.col}']])`
      });
    }
  }

  // 4. MISSING CATEGORICAL VALUES
  const catWithMissing: { col: string; stats: CategoricalStats }[] = [];
  for (const [colName, summary] of Object.entries(columnSummaries)) {
    if (summary.inferredType === 'categorical' && summary.hasMissing) {
      catWithMissing.push({ col: colName, stats: summary.stats as CategoricalStats });
    }
  }

  if (catWithMissing.length > 0) {
    for (const item of catWithMissing) {
      const severity = item.stats.missingPct > 40 ? 'critical' : 'warning';
      recommendations.push({
        id: nextId(),
        category: 'missing',
        severity,
        column: item.col,
        title: `Handle Missing Values in Categorical Column "${item.col}"`,
        description: `"${item.col}" has ${item.stats.missingCount} missing values (${item.stats.missingPct}%). Most frequent mode: "${item.stats.mode}".`,
        rationale:
          'Categorical missingness can either be replaced by the most frequent category (Mode Imputation) or treated as an informative dedicated category ("Missing" / "Unknown") so the model can learn missingness patterns.',
        suggestedAction:
          item.stats.missingPct > 15
            ? `Fill missing values with a new category "Missing" or "Unknown" to preserve structural absence.`
            : `Impute with mode ("${item.stats.mode}") using SimpleImputer(strategy='most_frequent').`,
        codeSnippet: item.stats.missingPct > 15
          ? `df['${item.col}'] = df['${item.col}'].fillna('Unknown')`
          : `df['${item.col}'] = df['${item.col}'].fillna(df['${item.col}'].mode()[0])`
      });
    }
  }

  // 5. DIFFERENT NUMERIC SCALES
  const numericCols = Object.values(columnSummaries).filter(
    s => s.inferredType === 'numeric' && !s.isConstant
  );

  if (numericCols.length >= 2) {
    const minMins = Math.min(...numericCols.map(c => (c.stats as NumericStats).min));
    const maxMaxs = Math.max(...numericCols.map(c => (c.stats as NumericStats).max));
    const ranges = numericCols.map(c => {
      const s = c.stats as NumericStats;
      return { col: c.name, range: s.max - s.min, stdDev: s.stdDev };
    });

    const maxRange = Math.max(...ranges.map(r => r.range));
    const minRange = Math.max(0.0001, Math.min(...ranges.map(r => r.range)));
    const ratio = maxRange / minRange;

    if (ratio > 50 || (maxMaxs > 1000 && minMins >= 0 && minMins < 1)) {
      const largestCol = ranges.find(r => r.range === maxRange)?.col || '';
      const smallestCol = ranges.find(r => r.range === minRange)?.col || '';

      recommendations.push({
        id: nextId(),
        category: 'scaling',
        severity: 'warning',
        title: 'Feature Scaling Recommended (Varying Numeric Magnitudes)',
        description: `Numeric features display vastly different ranges (e.g., "${largestCol}" span ~${maxRange.toFixed(0)} vs "${smallestCol}" span ~${minRange.toFixed(2)}).`,
        rationale:
          'Distance-based algorithms (KNN, SVM, K-Means) and gradient descent optimizers (Neural Networks, Logistic Regression) are heavily dominated by features with larger numerical magnitudes.',
        suggestedAction:
          'Apply StandardScaler (Z-score normalization) for bell-shaped distributions or RobustScaler if outliers exist. Alternatively use MinMaxScaler for bounded ranges [0, 1].',
        codeSnippet: `from sklearn.preprocessing import StandardScaler\nscaler = StandardScaler()\ndf[num_cols] = scaler.fit_transform(df[num_cols])`
      });
    }
  }

  // 6. HIGH-CARDINALITY CATEGORICAL COLUMNS
  for (const [colName, summary] of Object.entries(columnSummaries)) {
    if (summary.inferredType === 'categorical') {
      const stats = summary.stats as CategoricalStats;
      // High cardinality: either > 30 unique categories or unique count > 40% of rows
      if (stats.uniqueCount > 25 || (stats.cardinalityPct > 50 && stats.count > 30)) {
        recommendations.push({
          id: nextId(),
          category: 'cardinality',
          severity: stats.cardinalityPct > 80 ? 'critical' : 'warning',
          column: colName,
          title: `High Cardinality Detected in "${colName}" (${stats.uniqueCount} unique values)`,
          description: `"${colName}" has ${stats.uniqueCount} distinct categories (${stats.cardinalityPct}% of rows are unique).`,
          rationale:
            'Standard One-Hot Encoding on high-cardinality features causes severe curse of dimensionality, sparse memory explosion, and tree split degradation. If this column is an ID or arbitrary text, it may also lead to severe overfitting.',
          suggestedAction:
            stats.cardinalityPct > 85
              ? `Check if "${colName}" is a primary key, identifier, or freeform text. If it is an ID, consider dropping it.`
              : `Use Target Encoding, Frequency Encoding, or group long-tail infrequent categories into an "Other" bucket before encoding.`,
          codeSnippet: `# Bucket infrequent categories\ntop_cats = df['${colName}'].value_counts().nlargest(10).index\ndf['${colName}'] = df['${colName}'].apply(lambda x: x if x in top_cats else 'Other')`
        });
      }
    }
  }

  // 7. CLASS / CATEGORICAL IMBALANCE
  for (const [colName, summary] of Object.entries(columnSummaries)) {
    if (summary.inferredType === 'categorical') {
      const stats = summary.stats as CategoricalStats;
      if (stats.uniqueCount >= 2 && stats.uniqueCount <= 10 && stats.modePct >= 80) {
        recommendations.push({
          id: nextId(),
          category: 'imbalance',
          severity: stats.modePct >= 90 ? 'critical' : 'warning',
          column: colName,
          title: `Severe Category Imbalance in "${colName}" (${stats.modePct}% dominant)`,
          description: `The dominant class "${stats.mode}" accounts for ${stats.modePct}% of all entries in "${colName}".`,
          rationale:
            'If this column represents a classification target, models will tend to predict the majority class exclusively, showing misleadingly high accuracy while failing to detect minority cases.',
          suggestedAction:
            'If this is a target variable, apply stratified k-fold splits, adjust class weights (e.g. class_weight="balanced"), or employ resampling techniques (SMOTE, random undersampling). Evaluate with PR-AUC or F1-Score rather than raw accuracy.',
          codeSnippet: `# Stratified split and class weighting\nfrom sklearn.model_selection import train_test_split\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, test_size=0.2)`
        });
      }
    } else if (summary.inferredType === 'boolean') {
      const stats = summary.stats as BooleanStats;
      const dominantPct = Math.max(stats.truePct, stats.falsePct);
      if (dominantPct >= 85) {
        recommendations.push({
          id: nextId(),
          category: 'imbalance',
          severity: dominantPct >= 92 ? 'critical' : 'warning',
          column: colName,
          title: `Severe Binary Imbalance in "${colName}" (${dominantPct}% skewed)`,
          description: `Boolean values are heavily skewed (${stats.trueCount} True vs ${stats.falseCount} False).`,
          rationale:
            'Extreme imbalance causes standard loss functions to ignore the rare class.',
          suggestedAction:
            'Use balanced class weights, focal loss, or threshold adjustment during inference.',
          codeSnippet: `model = RandomForestClassifier(class_weight='balanced')`
        });
      }
    }
  }

  // 8. OUTLIER DETECTION
  for (const [colName, summary] of Object.entries(columnSummaries)) {
    if (summary.inferredType === 'numeric') {
      const stats = summary.stats as NumericStats;
      const outlierPct = stats.count > 0 ? (stats.outliersCount / stats.count) * 100 : 0;
      if (outlierPct > 5 && stats.outliersCount >= 3) {
        recommendations.push({
          id: nextId(),
          category: 'outliers',
          severity: outlierPct > 15 ? 'warning' : 'info',
          column: colName,
          title: `Outliers Detected in "${colName}" (${stats.outliersCount} samples)`,
          description: `Found ${stats.outliersCount} points (${outlierPct.toFixed(1)}%) outside the 1.5×IQR boundary (Q1=${stats.q1}, Q3=${stats.q3}).`,
          rationale:
            'Outliers heavily inflate mean squared error (MSE) and pull regression coefficients or clustering centroids away from the true underlying trend.',
          suggestedAction:
            'Consider IQR clipping (winsorization), log-transformation, or utilizing tree-based ensembles (XGBoost/LightGBM) which are robust to monotonic outlier scales.',
          codeSnippet: `# Winsorize / clip outliers\nlower = df['${colName}'].quantile(0.01)\nupper = df['${colName}'].quantile(0.99)\ndf['${colName}'] = df['${colName}'].clip(lower, upper)`
        });
      }
    }
  }

  return recommendations;
}
