import kraft_diagrams
import networkx as nx
import matplotlib.pyplot as plt
import itertools
import pandas as pd
from math import gcd
from numpy import cumsum
import json

def Weyl_to_Words(EO_type):
    g = len(EO_type)//2
    
    # Begin constructing the Weyl coset by making a "jump" array
    weyl_coset = [0 for i in range(2*g)]
    if EO_type[0] == 0:
        weyl_coset[0] = 1
        
    for i in range(1, 2*g):
        if EO_type[i] - EO_type[i-1] == 0:
            weyl_coset[i] = 1
    
    # Now assign numbers to the jump array. Start by assigning spots with
    # "1" with incrementing numbers started from 1. Then, repeat the process
    # with spots containing "0", with the counter starting from g+1
    counter = 1
    for i in range(2*g):
        if weyl_coset[i] == 1:
            weyl_coset[i] = counter
            counter += 1
    for i in range(2*g):
        if weyl_coset[i] == 0:
            weyl_coset[i] = counter
            counter += 1
            
    # 0- Based Indexing for ease - we'll convert back to 1-based indexing later
    weyl_coset = [i-1 for i in weyl_coset]
            
    # Create an indices array so we can keep track of the cycles in the Weyl coset
    indices = [i for i in range(g, 2*g)]
    indices.extend([i for i in range(g)])
    
    # Find the cycles in the Weyl Coset, and convert them into words
    words = []
    for i in range(2*g):
        if indices[i] != -1:
            # Find cycles in the Weyl Group Coset
            temp_path = [indices[i]]
            cur_index = i
            while True:
                temp_path.append(weyl_coset[cur_index])
                indices[cur_index] = -1
                try:
                    cur_index = indices.index(temp_path[-1])
                except:
                    break
            temp_path = temp_path[:-1]
            
            # From that cycle, construct the associated word
            word = ""
            for t in temp_path:
                if t >= g:
                    word += "F"
                else:
                    word += "V"
                    
            # Put the word in lexigraphical order
            temp_word = [word[i:] + word[:i] for i in range(len(word))]
            temp_word.sort()
            words.append(temp_word[0])
            
    # Bring the Weyl coset back to 1-based indexing
    weyl_coset = [i+1 for i in weyl_coset]
    
    return weyl_coset, words

def is_indecomposable(words):
    # If there are more than 2 words, it's decomposable
    if len(words) > 2:
        return False
    # If there is only 1 word, it's indecomposable
    if len(words) == 1:
        return True
    # If there are two words, it may or may not be indecomposable
    word1 = words[0]
    
    """
    For a multiset of 2 words to be indecomposable, the following has to be true:
        1. w1 != w1^c
        2. w1 != any rotation of w1
    """
    word1_c = word1.replace("V", "X").replace("F", "V").replace("X", "F")
    for i in range(0, len(word1)):
        if word1 == word1_c[i:] + word1_c[:i]:
            return False
    for i in range(1, len(word1)):
        if word1 == word1[i:] + word1[:i]:
            return False
    return True
    
    
# Create diagram from Weyl Group Coset
def create_diagram(weyl_coset):
    g = len(weyl_coset)//2
    
    # Create an empty diagram to store
    diagram = {i:[] for i in range(1, 2*g+1)}
    # Loop through each element in the Weyl Group Coset
    for j in range(1, 2*g+1):
        # F(e_j) = e_{w(j)-g} if w(j) > g
        # F(e_j) = 0 if w(j) <= g
        if weyl_coset[j-1] > g:
            diagram[j].append((weyl_coset[j-1] - g, "F"))
        
        # V(e_j) = 0 if j <= g
        # V(e_j) = e_{w^{-1}(j-g)} if j > g
        # V(e_{w^{-1}(j-g)})^{-1} = e_j if j > g
        if j > g:
            diagram[j].append((weyl_coset[weyl_coset.index(j-g)], "V"))
            
    return diagram

# The dimension of the stratum is the sum of the values in the elementary sequence
def stratum_dim(elem_seq):
    return sum(elem_seq[:len(elem_seq)//2])

def SSLocus_Interaction(TL_Slopes, HS_Slope):
    contained_in = "False"
    intersects = "False"
    if HS_Slope == (1, 2): # If the Harashita Slope is 1/2, then it is contained in. Otherwise, it is not.
        contained_in = "True"
        intersects = "True"
    elif len(TL_Slopes) == 1: # If the TL Slopes are all 1/2, but the Harashita Slope isn't, it implies intersection, but not containment
        intersects = "True"
    elif TL_Slopes[0][0] != "0": # If the TL Slopes are not all 1/2, and the Harashita Slope isn't 1/2, and there isn't a 0 in the TL Slopes, then we don't know if it intersects
        intersects = "Unknown"
    
    return [intersects, contained_in]
        

# Generate information for all possible Elementary Sequences in Ag
def generate_Ag(g):
    # Store all possible EO Types for this dimension
    all_EO_Types = []
    for EO_type in list(itertools.product([0, 1], repeat=g)):
        EO_type = list(EO_type)
        temp_EO = [int(i) for i in list(cumsum(EO_type))]
        for i in range(g-1, 0, -1):
            if temp_EO[i] - temp_EO[i-1] == 0:
                temp_EO.append(temp_EO[-1]+1)
            else:
                temp_EO.append(temp_EO[-1])
        if temp_EO[0] == 1:
            temp_EO.append(temp_EO[-1])
        else:
            temp_EO.append(temp_EO[-1]+1)
        #temp_EO = ",".join([str(i) for i in temp_EO])
        all_EO_Types.append(temp_EO)
        
    Ag_data = {}
    
    # Find information for all possible EO Types
    for EO_type in all_EO_Types:
        weyl_coset, words = Weyl_to_Words(EO_type)
        HS_Slope = kraft_diagrams.Harashita_Slope(EO_type)
        TL_Slopes = kraft_diagrams.TL_slope(words)
        SSL_Interaction = SSLocus_Interaction(TL_Slopes, HS_Slope)
        Indecomposable = is_indecomposable(words)
        
        # Weyl Group Coset Complement
        Weyl_complement = [weyl_coset.index(i+1)+1 for i in range(2*g)]
        
        
        Ag_data[",".join([str(i) for i in EO_type])] = {"Words":",".join(words), 
                                                        "Weyl_Coset":",".join([str(i) for i in weyl_coset]),
                                                        "Weyl_Complement":",".join([str(i) for i in Weyl_complement]),                                                  
                                                        "HS_Slope":HS_Slope,
                                                        "TL_Slopes":TL_Slopes,
                                                        "SS_Locus_Interaction": SSL_Interaction,
                                                        "Indecomposable":Indecomposable,
                                                        "Unitary_Signatures":[],
                                                        "Unitary_Indices":[],
                                                        "Unitary_StratumDim":[],
                                                        "Stratum_Dim":stratum_dim(EO_type)}
        
        
    # Find Unitary Signatures that map to these non-unitary variants
    
    for b in range(g+1):
        for strata in list(itertools.combinations(list(range(1, g+1)), b)):
            diagram = kraft_diagrams.build_diagram(g, strata)
            signature = (g-b, b)
            words = kraft_diagrams.find_words(diagram)
            EO_Type = ",".join([str(i) for i in kraft_diagrams.find_EO_type(words)])
            strata_dim = kraft_diagrams.stratum_dimension(strata, b)
            Ag_data[EO_Type]["Unitary_Signatures"].append(signature)
            Ag_data[EO_Type]["Unitary_Indices"].append(strata)
            Ag_data[EO_Type]["Unitary_StratumDim"].append(strata_dim)
    
            
    return Ag_data

if __name__ == "__main__":
    #Weyl_coset, Words = Weyl_to_Words([0, 0, 0, 0, 1, 1, 2, 3, 4, 5])
    #diagram = create_diagram(Weyl_coset)
    
    all_Ag_data = {}
    
    for g in range(1, 11):
        all_Ag_data.update(generate_Ag(g))
        
    with open("Ag_data.json", "w") as file:
        json.dump(all_Ag_data, file, indent=3)
    
    