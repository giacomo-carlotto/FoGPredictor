import numpy as np
import pandas as pd
from scipy.stats import mode
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Perceptron
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

DATA_FILE: str = 'fog_predictor_imu_test_data_alt.csv'

data: pd.DataFrame = pd.read_csv(DATA_FILE, sep=',')

print('Shape of the dataset (rows, columns):', data.shape)
print('\nColumn names:', list(data.columns))
print('\nFirst rows:')
print(data.head())
print(data.describe())

feature_names: list = ['acc_x_ms2', 'acc_y_ms2', 'acc_z_ms2', 'gyro_x_degs', 'gyro_y_degs', 'gyro_z_degs']

X_raw: np.ndarray = data[feature_names].to_numpy(dtype=float)
Y_raw: np.ndarray = data['label'].to_numpy(dtype=int)

# --- UNICA AGGIUNTA: finestre da 2s (128 campioni a 64Hz) + energia FFT (3-8 Hz vs 0.5-3 Hz) ---
fs, win_size, step = 64, 128, 32
freqs = np.fft.rfftfreq(win_size, d=1.0 / fs)
loco_mask = (freqs >= 0.5) & (freqs < 3.0)
freeze_mask = (freqs >= 3.0) & (freqs <= 8.0)

X_list, Y_list = [], []
for start in range(0, len(X_raw) - win_size + 1, step):
    w_x = X_raw[start:start + win_size]
    w_y = Y_raw[start:start + win_size]
    feats = []
    for ch in range(w_x.shape[1]):
        sig = w_x[:, ch] - np.mean(w_x[:, ch])
        psd = np.abs(np.fft.rfft(sig)) ** 2
        p_loco = np.sum(psd[loco_mask]) + 1e-8
        p_freeze = np.sum(psd[freeze_mask])
        feats.extend([np.std(sig), p_loco, p_freeze, p_freeze / p_loco])
    X_list.append(feats)
    Y_list.append(int(mode(w_y, keepdims=False).mode))

X: np.ndarray = np.array(X_list, dtype=float)
Y: np.ndarray = np.array(Y_list, dtype=float)
# -----------------------------------------------------------------------------------------------

IDnumber: int = 2101830
np.random.seed(IDnumber)

m: int = X.shape[0]
permutation = np.random.permutation(m)

X_perm: np.ndarray = X[permutation]
Y_perm: np.ndarray = Y[permutation]

fraction_train: float = 0.7
m_train: int = int(m * fraction_train)
m_test: int = m - m_train

X_train: np.ndarray = X_perm[:m_train, :]
Y_train: np.ndarray = Y_perm[:m_train]

X_test: np.ndarray = X_perm[m_train:, :]
Y_test: np.ndarray = Y_perm[m_train:]

scaler = StandardScaler().fit(X_train)
X_train_scaled: np.ndarray = scaler.transform(X_train)
X_test_scaled: np.ndarray = scaler.transform(X_test)

perceptron = Perceptron(random_state=IDnumber, tol=1e-3)
perceptron.fit(X_train_scaled, Y_train)

logreg = LogisticRegression(random_state=IDnumber, max_iter=2000)
logreg.fit(X_train_scaled, Y_train)

nn = MLPClassifier(hidden_layer_sizes=(32, 16), max_iter=2000, random_state=IDnumber)
nn.fit(X_train_scaled, Y_train)

print("\nPerceptron training error:", 1.0 - perceptron.score(X_train_scaled, Y_train))
print("Perceptron test error:    ", 1.0 - perceptron.score(X_test_scaled, Y_test))
print("LogReg training error:    ", 1.0 - logreg.score(X_train_scaled, Y_train))
print("LogReg test error:        ", 1.0 - logreg.score(X_test_scaled, Y_test))
print("NeuralNet training error: ", 1.0 - nn.score(X_train_scaled, Y_train))
print("NeuralNet test error:     ", 1.0 - nn.score(X_test_scaled, Y_test))

print("\nPerceptron coefficients:")
print(perceptron.coef_)
print("\nLogistic Regression coefficients:")
print(logreg.coef_)

pred_p = perceptron.predict(X_test_scaled)
pred_l = logreg.predict(X_test_scaled)
disagree = np.flatnonzero(pred_p != pred_l)
print("\nNumber of test samples on which predictions disagree:", len(disagree))
print("Indices of disagreements:", disagree)

proba = logreg.predict_proba(X_test_scaled)
print("\nFirst five Logistic Regression class probabilities:")
print(proba[:5])