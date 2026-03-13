import numpy as np

def preprocess(data):
    # Provide default values for missing fields
    packet_size = data.get("packet_size", 0)
    frequency = data.get("frequency", 0)
    cpu_usage = data.get("cpu_usage", 0)
    file_signature = data.get("file_signature", 0)
    
    features = np.array([
        packet_size,
        frequency,
        cpu_usage,
        file_signature
    ]).reshape(1, -1)
    
    # Pad to 78 features for trained model
    padded = np.zeros((1, 78))
    padded[:, :4] = features
    return padded
